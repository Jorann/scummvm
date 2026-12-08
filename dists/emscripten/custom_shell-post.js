// Workaround for https://github.com/emscripten-core/emscripten/pull/9803
// which results in mouse events not working anymore after context switches 
// (i.e. when launching a game)
/*global JSEvents*/
JSEvents.removeAllHandlersOnTarget = function(){};

// Fix for duplicate event-handler registration: SDL re-registers its event
// callbacks multiple times during launch, and the stock registerOrRemoveHandler
// always addEventListener() without checking for an existing handler on the
// same target+eventType. Result: every keypress fires N handlers => N times
// input. Dedupe so a registration for a target+eventType replaces the old one.
(function () {
  if (typeof JSEvents === 'undefined' || JSEvents.__dedupePatched) return;
  JSEvents.__dedupePatched = true;
  const orig = JSEvents.registerOrRemoveHandler.bind(JSEvents);
  JSEvents.registerOrRemoveHandler = function (eventHandler) {
    if (eventHandler && eventHandler.callbackfunc) {
      for (var i = 0; i < JSEvents.eventHandlers.length; ++i) {
        if (JSEvents.eventHandlers[i].target == eventHandler.target &&
            JSEvents.eventHandlers[i].eventTypeString == eventHandler.eventTypeString) {
          JSEvents._removeHandler(i--);
        }
      }
    }
    return orig(eventHandler);
  };
})();

// Make sure to release any resources (e.g. RetroWave or Midi Devices) when leaving the page
window.addEventListener("beforeunload", function (e) {
	Module["_raise"](2); // SIGINT
});
