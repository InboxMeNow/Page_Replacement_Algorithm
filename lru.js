function simulateLRU(pages, frameCount) {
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
    let usedFrameIndex = hitFrameIndex;

    if (hit) {
      timers[hitFrameIndex] = 0;
    } else {
      pageFaults += 1;
      changedFrameIndex = findBiggestTimerIndex(frames, timers);
      usedFrameIndex = changedFrameIndex;
      replacedPage = frames[changedFrameIndex];
      frames[changedFrameIndex] = page;
      timers[changedFrameIndex] = 0;
    }

    increaseTimers(timers, usedFrameIndex);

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
