const SAMPLE_PAGES = "7,0,1,2,0,3,0,4,2,3,0,3,2,1,2,0,1,7,0,1";
const SAMPLE_FRAMES = 3;

const ALGORITHMS = {
  fifo: {
    shortName: "FIFO",
    title: "Mô phỏng thuật toán FIFO",
    description:
      "Nhập chuỗi số hiệu trang và số frame, chương trình sẽ mô phỏng từng bước thay thế trang theo hàng đợi FIFO và tính tổng số lần page fault.",
    logicTitle: "Logic FIFO",
    logicRows: [
      "[+] Nếu trang đã có trong frame, đánh dấu page hit.",
      "[+] Nếu trang chưa có, tăng page fault và nạp trang vào frame trống.",
      "[+] Trang mới có timer = 0, các trang cũ tăng timer sau mỗi bước.",
      "[+] Khi frame đầy, thay trang có timer lớn nhất bằng trang mới.",
    ],
    simulate: simulateFIFO,
  },
  lru: {
    shortName: "LRU",
    title: "Thuật toán thay thế trang đã không sử dụng lâu nhất (LRU)",
    description:
      "LRU thay trang có thời gian không được sử dụng lâu nhất. Mỗi trang trong frame có một biến đếm timer; timer lớn nhất sẽ bị thay thế.",
    logicTitle: "Logic LRU",
    logicRows: [
      "[+] Nếu trang đã có trong frame, đánh dấu page hit và reset timer của trang đó về 0.",
      "[+] Nếu trang chưa có, tăng page fault và nạp trang vào frame trống.",
      "[+] Sau mỗi bước, các trang không vừa được dùng sẽ tăng timer.",
      "[+] Khi frame đầy, thay trang có timer lớn nhất vì đó là trang lâu không được sử dụng nhất.",
    ],
    simulate: simulateLRU,
  },
  secondChance: {
    shortName: "Second Chance",
    title: "Thuật toán thay thế trang Second Chance",
    description:
      "Second Chance dùng ref bit 0/1. Trang có ref bit = 1 được cho cơ hội thứ hai; trang có ref bit = 0 tại vị trí con trỏ sẽ bị thay thế.",
    logicTitle: "Logic Second Chance",
    logicRows: [
      "[+] Mỗi frame có một ref bit, giá trị ban đầu là null khi frame còn trống.",
      "[+] Nếu page hit, đặt ref bit của trang đó = 1.",
      "[+] Nếu page fault, con trỏ kiểm tra lần lượt các frame.",
      "[+] Gặp ref bit = 1 thì đổi thành 0 và bỏ qua frame đó.",
      "[+] Gặp ref bit = 0 hoặc frame trống thì thay trang tại frame đó.",
    ],
    simulate: simulateSecondChance,
  },
};

let activeAlgorithm = "fifo";

const form = document.querySelector("#fifo-form");
const pageInput = document.querySelector("#page-input");
const frameInput = document.querySelector("#frame-input");
const sampleButton = document.querySelector("#sample-button");
const errorMessage = document.querySelector("#error-message");
const faultCount = document.querySelector("#fault-count");
const hitCount = document.querySelector("#hit-count");
const faultRate = document.querySelector("#fault-rate");
const tableHead = document.querySelector("#table-head");
const tableBody = document.querySelector("#table-body");
const tabButtons = document.querySelectorAll("[data-algorithm]");
const algorithmTitle = document.querySelector("#algorithm-title");
const algorithmDescription = document.querySelector("#algorithm-description");
const logicTitle = document.querySelector("#logic-title");
const logicList = document.querySelector("#logic-list");
const activeAlgorithmLabel = document.querySelector("#active-algorithm");

function renderSimulation(result) {
  setText(faultCount, result.pageFaults);
  setText(hitCount, result.pageHits);
  setText(faultRate, Math.round(result.faultRate * 100) + "%");

  tableHead.innerHTML = "";
  tableBody.innerHTML = "";

  const headerRow = document.createElement("tr");
  const refHeader = createHeaderCell("ref");
  refHeader.classList.add("row-label");
  headerRow.appendChild(refHeader);

  for (let i = 0; i < result.steps.length; i += 1) {
    const step = result.steps[i];
    const cell = createHeaderCell(String(step.page));
    cell.classList.add("step-cell", step.fault ? "fault-column" : "hit-column");
    cell.dataset.step = step.index + 1;
    headerRow.appendChild(cell);
  }

  tableHead.appendChild(headerRow);

  for (let frameIndex = 0; frameIndex < result.frameCount; frameIndex += 1) {
    const row = document.createElement("tr");
    const rowHeader = createHeaderCell("frame " + (frameIndex + 1));
    rowHeader.classList.add("row-label");
    row.appendChild(rowHeader);

    for (let stepIndex = 0; stepIndex < result.steps.length; stepIndex += 1) {
      const step = result.steps[stepIndex];
      const cell = document.createElement("td");
      const value = step.frames[frameIndex];
      cell.textContent = value === null ? "-" : value;
      cell.classList.add("step-cell", step.fault ? "fault-column" : "hit-column");

      if (step.changedFrameIndex === frameIndex) {
        cell.classList.add("changed-frame");
      }

      row.appendChild(cell);
    }

    tableBody.appendChild(row);
  }

  renderStatusRow(result);
}

function renderStatusRow(result) {
  const statusRow = document.createElement("tr");
  statusRow.className = "status-row";
  const statusHeader = createHeaderCell("status");
  statusHeader.classList.add("row-label");
  statusRow.appendChild(statusHeader);

  for (let i = 0; i < result.steps.length; i += 1) {
    const step = result.steps[i];
    const cell = document.createElement("td");
    cell.textContent = step.fault ? "F" : "H";
    cell.classList.add(
      "step-cell",
      step.fault ? "fault-cell" : "hit-cell",
      step.fault ? "fault-column" : "hit-column",
    );
    statusRow.appendChild(cell);
  }

  tableBody.appendChild(statusRow);
}

function renderAlgorithmText() {
  const algorithm = ALGORITHMS[activeAlgorithm];

  setText(algorithmTitle, algorithm.title);
  setText(algorithmDescription, algorithm.description);
  setText(logicTitle, algorithm.logicTitle);
  setText(activeAlgorithmLabel, "[x] Đang sử dụng: " + algorithm.shortName);

  logicList.innerHTML = "";

  for (let i = 0; i < algorithm.logicRows.length; i += 1) {
    const item = document.createElement("p");
    item.textContent = algorithm.logicRows[i];
    logicList.appendChild(item);
  }
}

function createHeaderCell(text) {
  const cell = document.createElement("th");
  cell.scope = "col";
  cell.textContent = text;
  return cell;
}

function setText(element, value) {
  if (element) {
    element.textContent = value;
  }
}

function runSimulation() {
  try {
    const pages = parsePageReference(pageInput.value);
    const frameCount = Number(frameInput.value);
    const result = ALGORITHMS[activeAlgorithm].simulate(pages, frameCount);

    errorMessage.textContent = "";
    renderSimulation(result);
  } catch (error) {
    errorMessage.textContent = error.message;
  }
}

for (let i = 0; i < tabButtons.length; i += 1) {
  const button = tabButtons[i];

  button.addEventListener("click", function () {
    activeAlgorithm = button.dataset.algorithm;

    for (let j = 0; j < tabButtons.length; j += 1) {
      const tabButton = tabButtons[j];
      const isActive = tabButton === button;
      const algorithm = ALGORITHMS[tabButton.dataset.algorithm];

      tabButton.classList.toggle("button-tab-active", isActive);
      tabButton.setAttribute("aria-selected", String(isActive));
      tabButton.textContent = (isActive ? "[x] " : "[ ] ") + algorithm.shortName;
    }

    renderAlgorithmText();
    runSimulation();
  });
}

form.addEventListener("submit", function (event) {
  event.preventDefault();
  runSimulation();
});

sampleButton.addEventListener("click", function () {
  pageInput.value = SAMPLE_PAGES;
  frameInput.value = SAMPLE_FRAMES;
  runSimulation();
});

renderAlgorithmText();
runSimulation();
