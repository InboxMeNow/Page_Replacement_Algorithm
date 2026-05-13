function parsePageReference(input) {
  const parts = input.split(/[\s,;]+/);
  const pages = [];

  for (let i = 0; i < parts.length; i += 1) {
    const text = parts[i].trim();

    if (text === "") {
      continue;
    }

    const page = Number(text);

    if (!Number.isInteger(page) || page < 0) {
      throw new Error("Chuỗi trang chỉ được chứa số nguyên không âm.");
    }

    pages.push(page);
  }

  return pages;
}

function simulateFIFO(pages, frameCount) {
  validateInput(pages, frameCount);

  const frames = createEmptyArray(frameCount);
  const timers = createEmptyArray(frameCount);
  const steps = [];
  let pageFaults = 0;

  for (let index = 0; index < pages.length; index += 1) {
    const page = pages[index];
    const hitFrameIndex = findPageIndex(frames, page);
    const hit = hitFrameIndex !== -1;
    let replacedPage = null;
    let changedFrameIndex = -1;

    if (!hit) {
      pageFaults += 1;
      changedFrameIndex = findBiggestTimerIndex(frames, timers);
      replacedPage = frames[changedFrameIndex];
      frames[changedFrameIndex] = page;
      timers[changedFrameIndex] = 0;
    }

    increaseTimers(timers, changedFrameIndex);

    steps.push({
      index: index,
      page: page,
      hit: hit,
      fault: !hit,
      frames: copyArray(frames),
      timers: copyArray(timers),
      replacedPage: replacedPage,
      changedFrameIndex: changedFrameIndex,
    });
  }

  return {
    pages: pages,
    frameCount: frameCount,
    steps: steps,
    pageFaults: pageFaults,
    pageHits: pages.length - pageFaults,
    faultRate: pageFaults / pages.length,
  };
}

function validateInput(pages, frameCount) {
  if (!Array.isArray(pages) || pages.length === 0) {
    throw new Error("Vui lòng nhập ít nhất một số hiệu trang.");
  }

  if (!Number.isInteger(frameCount) || frameCount < 1) {
    throw new Error("Số frame phải là số nguyên lớn hơn hoặc bằng 1.");
  }
}

function createEmptyArray(size) {
  const array = [];

  for (let i = 0; i < size; i += 1) {
    array.push(null);
  }

  return array;
}

function findPageIndex(frames, page) {
  for (let i = 0; i < frames.length; i += 1) {
    if (frames[i] === page) {
      return i;
    }
  }

  return -1;
}

function findBiggestTimerIndex(frames, timers) {
  for (let i = 0; i < frames.length; i += 1) {
    if (frames[i] === null) {
      return i;
    }
  }

  let biggestTimerIndex = 0;

  for (let i = 1; i < timers.length; i += 1) {
    if (timers[i] > timers[biggestTimerIndex]) {
      biggestTimerIndex = i;
    }
  }

  return biggestTimerIndex;
}

function increaseTimers(timers, changedFrameIndex) {
  for (let i = 0; i < timers.length; i += 1) {
    if (timers[i] !== null && i !== changedFrameIndex) {
      timers[i] += 1;
    }
  }
}

function copyArray(array) {
  const newArray = [];

  for (let i = 0; i < array.length; i += 1) {
    newArray.push(array[i]);
  }

  return newArray;
}
