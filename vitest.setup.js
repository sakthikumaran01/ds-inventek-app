import "@testing-library/jest-dom/vitest";

// jsdom has no IntersectionObserver: components that wait until they scroll into
// view need a stub. Instances are
// tracked on `global.__intersectionObserverInstances` so tests can manually
// fire a callback to simulate an element scrolling into view.
global.__intersectionObserverInstances = [];

class MockIntersectionObserver {
  constructor(callback) {
    this.callback = callback;
    global.__intersectionObserverInstances.push(this);
  }
  observe = () => {};
  unobserve = () => {};
  disconnect = () => {};
}

global.IntersectionObserver = MockIntersectionObserver;

// jsdom has no matchMedia either: every query answers "no" (dark, no reduced
// motion, no fine pointer).
global.matchMedia ??= () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
