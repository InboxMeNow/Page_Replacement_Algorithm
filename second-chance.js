function simulateSecondChance(pages, frameCount) {
  validateInput(pages, frameCount);

  const frames = createEmptyArray(frameCount);
  const refBits = createEmptyArray(frameCount);
  const steps = [];
  let pageFaults = 0;
  let pointer = 0;

  for (let index = 0; index < pages.length; index += 1) {
    const page = pages[index];
    const hitFrameIndex = findPageIndex(frames, page);
    const hit = hitFrameIndex !== -1;
    let replacedPage = null;
    let changedFrameIndex = -1;

    if (hit) {
      refBits[hitFrameIndex] = 1;
    } else {
      pageFaults += 1;
      changedFrameIndex = findSecondChanceFrame(frames, refBits, pointer);
      replacedPage = frames[changedFrameIndex];
      frames[changedFrameIndex] = page;
      refBits[changedFrameIndex] = 1;
      pointer = changedFrameIndex + 1;

      if (pointer === frameCount) {
        pointer = 0;
      }
    }

    steps.push({
      index: index,
      page: page,
      hit: hit,
      fault: !hit,
      frames: copyArray(frames),
      refBits: copyArray(refBits),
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

function findSecondChanceFrame(frames, refBits, startPointer) {
  let pointer = startPointer;

  while (true) {
    if (frames[pointer] === null) {
      return pointer;
    }

    if (refBits[pointer] === 0) {
      return pointer;
    }

    refBits[pointer] = 0;
    pointer += 1;

    if (pointer === frames.length) {
      pointer = 0;
    }
  }
}
