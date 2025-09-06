// Event Logger Script - Logs all event listeners in the browser console
(function() {
    console.log('%c🔍 Event Logger Started', 'background: #222; color: #bada55; font-size: 16px; padding: 4px;');
    
    // Store original addEventListener
    const originalAddEventListener = EventTarget.prototype.addEventListener;
    const originalRemoveEventListener = EventTarget.prototype.removeEventListener;
    
    // Track registered listeners
    const listeners = new WeakMap();
    
    // Override addEventListener
    EventTarget.prototype.addEventListener = function(type, listener, options) {
        // Store listener info
        if (!listeners.has(this)) {
            listeners.set(this, []);
        }
        listeners.get(this).push({type, listener, options});
        
        // Create wrapped listener that logs before executing
        const wrappedListener = function(event) {
            const target = event.target;
            const currentTarget = event.currentTarget;
            
            console.group(`%c🎯 Event: ${event.type}`, 'color: #00aaff; font-weight: bold;');
            console.log('Event Object:', event);
            console.log('Target Element:', target);
            console.log('Current Target:', currentTarget);
            console.log('Target HTML:', target?.outerHTML?.substring(0, 100) + '...');
            console.log('Target Classes:', target?.className || 'none');
            console.log('Target ID:', target?.id || 'none');
            console.log('Event Phase:', ['NONE', 'CAPTURING', 'AT_TARGET', 'BUBBLING'][event.eventPhase]);
            console.log('Bubbles:', event.bubbles);
            console.log('Timestamp:', new Date(event.timeStamp).toISOString());
            
            // Log additional info for specific event types
            if (event instanceof MouseEvent) {
                console.log('Mouse Position:', `(${event.clientX}, ${event.clientY})`);
                console.log('Button:', event.button);
            } else if (event instanceof KeyboardEvent) {
                console.log('Key:', event.key);
                console.log('Code:', event.code);
                console.log('Modifiers:', {
                    ctrl: event.ctrlKey,
                    alt: event.altKey,
                    shift: event.shiftKey,
                    meta: event.metaKey
                });
            } else if (event instanceof InputEvent) {
                console.log('Input Type:', event.inputType);
                console.log('Data:', event.data);
            }
            
            // Try to find where the listener was registered (stack trace)
            console.log('Listener Function:', listener.toString().substring(0, 100) + '...');
            
            console.groupEnd();
            
            // Call original listener
            if (typeof listener === 'function') {
                return listener.call(this, event);
            } else if (listener && typeof listener.handleEvent === 'function') {
                return listener.handleEvent.call(listener, event);
            }
        };
        
        // Call original addEventListener with wrapped listener
        return originalAddEventListener.call(this, type, wrappedListener, options);
    };
    
    // Also log events using capture on document to catch all bubbling events
    const eventTypes = [
        // Mouse events
        'click', 'dblclick', 'mousedown', 'mouseup', 'mousemove', 'mouseenter', 'mouseleave', 'mouseover', 'mouseout', 'contextmenu',
        // Keyboard events
        'keydown', 'keyup', 'keypress',
        // Form events
        'focus', 'blur', 'change', 'input', 'submit', 'reset',
        // Touch events
        'touchstart', 'touchmove', 'touchend', 'touchcancel',
        // Scroll & resize
        'scroll', 'resize',
        // Drag events
        'dragstart', 'drag', 'dragend', 'dragenter', 'dragover', 'dragleave', 'drop',
        // Clipboard
        'copy', 'cut', 'paste',
        // Media events
        'play', 'pause', 'ended', 'loadstart', 'progress',
        // Other common events
        'load', 'error', 'abort', 'beforeunload', 'unload'
    ];
    
    // Add global listeners for all common event types
    eventTypes.forEach(eventType => {
        document.addEventListener(eventType, function(event) {
            // This will catch events that bubble up
        }, true); // Use capture phase
    });
    
    // Override removeEventListener to maintain consistency
    EventTarget.prototype.removeEventListener = function(type, listener, options) {
        // You might want to add logging here too
        return originalRemoveEventListener.call(this, type, listener, options);
    };
    
    console.log('%c✅ Event logging is now active! Interact with the page to see events.', 'color: #00ff00; font-weight: bold;');
    console.log('Tip: Click, type, scroll, or interact with any element to see event details.');
})();