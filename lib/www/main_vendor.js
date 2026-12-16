// source ./browser/eval.js
function __eval(source, include) {
	"use strict";

	try {
	
		return eval.call(window, source);

	} catch (error) {
		error.url = include && include.url;
		console.error(error);
	}
	
}

// end:source ./browser/eval.js
// source ./umd/umd.js
(function (root, factory) {
    'use strict';

    var _global, _module;

    _global = typeof window === 'undefined' ? global : window;

    if (root != null && root !== _global && root.exports) {
        _module = root;
    }
    if (_module == null) {
        _module = typeof module === 'undefined' ? { exports: {} } : module;
    }

    factory(_global, _module, _module.exports, _global.document);

    if (typeof include !== 'undefined' && typeof include.js === 'function') {
        include.exports = _module.exports;
        // allow only one `include` per application
        return;
    }
    _global.include = _module.exports.include;
    _global.includeLib = _module.exports.includeLib;

}(this, function (global, module, exports, document) {
    'use strict';

    var CURRENT_MODULE = module;

    var _src_Bin = {};
var _src_Config = {};
var _src_CustomLoader = {};
var _src_Events = {};
var _src_Helper = {};
var _src_Include = {};
var _src_IncludeDeferred = {};
var _src_LazyModule = {};
var _src_PathResolver = {};
var _src_Resource = {};
var _src_Routing = {};
var _src_ScriptStack = {};
var _src_browser_init = {};
var _src_global = {};
var _src_loader_json = {};
var _src_loader_load = {};
var _src_loader_mask = {};
var _src_models_State = {};
var _src_models_Type = {};
var _src_modules_amd = {};
var _src_modules_common = {};
var _src_utils_array = {};
var _src_utils_class_Dfr = {};
var _src_utils_fn = {};
var _src_utils_object = {};
var _src_utils_path = {};
var _src_utils_res = {};
var _src_utils_tree = {};
var _src_worker_WorkerClient = {};
var _src_worker_WorkerLoader = {};

// source ./ModuleSimplified.js
var _src_global;
(function () {
    // ensure AMD is not active for the model, so that any UMD exports as commonjs
    var define = null;
    var exports = _src_global != null ? _src_global : {};
    var module = { exports: exports };

    "use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.noConflict = exports.include = exports.document = exports.module = exports.global = exports.handler = exports.refs = exports.isWeb = exports.isNode = exports.isBrowser = exports.__require = exports.emptyResponse = exports.IncludeLib = exports.loadBags = void 0;
var _global = typeof global === 'undefined' ? null : global;
exports.global = _global;
var _module = typeof module === 'undefined' ? null : module;
exports.module = _module;
var _document = typeof document === 'undefined' ? null : document;
exports.document = _document;
var _require = typeof require === 'undefined' ? null : require;
var _include = global === null || global === void 0 ? void 0 : global.include;
exports.include = _include;
exports.loadBags = [
    _document
];
exports.IncludeLib = {
    loadBags: exports.loadBags,
};
exports.emptyResponse = {
    load: {}
};
exports.__require = {
    nativeRequire: _require,
    includeRequire: null
};
var _isBrowser = false, _isNode = false;
//#if (BROWSER)
_isBrowser = true;
_isNode = false;
//#endif
exports.isBrowser = _isBrowser;
exports.isNode = _isNode;
exports.isWeb = !!(typeof location !== 'undefined' && location.protocol && /^https?:/.test(location.protocol));
exports.refs = {
    XMLHttpRequest: global.XMLHttpRequest,
    evaluate: typeof __eval !== 'undefined' ? __eval : null
};
exports.handler = {
    onerror: null
};
var __noConflict = {
    require: _global.require,
    module: _global.module,
    include: _global.include,
    exports: _global.exports
};
function noConflict() {
    for (var key in __noConflict) {
        try {
            _global[key] = __noConflict[key];
        }
        catch (error) { }
    }
}
exports.noConflict = noConflict;
;

    function __isObj(x) {
        return x != null && typeof x === 'object' && x.constructor === Object;
    }
    if (_src_global === module.exports) {
        // do nothing if
    } else if (__isObj(_src_global) && __isObj(module.exports)) {
        Object.assign(_src_global, module.exports);
    } else {
        _src_global = module.exports;
    }

    ;
}());

// end:source ./ModuleSimplified.js


// source ./ModuleSimplified.js
var _src_models_Type;
(function () {
    // ensure AMD is not active for the model, so that any UMD exports as commonjs
    var define = null;
    var exports = _src_models_Type != null ? _src_models_Type : {};
    var module = { exports: exports };

    "use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ResourceType = void 0;
var ResourceType;
(function (ResourceType) {
    ResourceType["Js"] = "js";
    ResourceType["Css"] = "css";
    ResourceType["Load"] = "load";
    ResourceType["Ajax"] = "ajax";
    ResourceType["Embed"] = "embed";
    ResourceType["Lazy"] = "lazy";
    ResourceType["Mask"] = "mask";
})(ResourceType = exports.ResourceType || (exports.ResourceType = {}));
;

    function __isObj(x) {
        return x != null && typeof x === 'object' && x.constructor === Object;
    }
    if (_src_models_Type === module.exports) {
        // do nothing if
    } else if (__isObj(_src_models_Type) && __isObj(module.exports)) {
        Object.assign(_src_models_Type, module.exports);
    } else {
        _src_models_Type = module.exports;
    }

    ;
}());

// end:source ./ModuleSimplified.js


// source ./ModuleSimplified.js
var _src_utils_array;
(function () {
    // ensure AMD is not active for the model, so that any UMD exports as commonjs
    var define = null;
    var exports = _src_utils_array != null ? _src_utils_array : {};
    var module = { exports: exports };

    "use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.arr_indexOf = exports.arr_ensure = exports.arr_invoke = void 0;
function arr_invoke(arr, args, ctx) {
    if (arr == null || arr instanceof Array === false) {
        return;
    }
    for (var i = 0, length = arr.length; i < length; i++) {
        if (typeof arr[i] !== 'function') {
            continue;
        }
        if (args == null) {
            arr[i].call(ctx);
        }
        else {
            arr[i].apply(ctx, args);
        }
    }
}
exports.arr_invoke = arr_invoke;
function arr_ensure(obj, xpath) {
    if (!xpath) {
        return obj;
    }
    var arr = xpath.split('.'), imax = arr.length - 1, i = 0, key;
    for (; i < imax; i++) {
        key = arr[i];
        obj = obj[key] || (obj[key] = {});
    }
    key = arr[imax];
    return obj[key] || (obj[key] = []);
}
exports.arr_ensure = arr_ensure;
function arr_indexOf(arr, fn) {
    if (arr == null)
        return -1;
    var imax = arr.length, i = -1;
    while (++i < imax) {
        if (fn(arr[i], i))
            return i;
    }
    return -1;
}
exports.arr_indexOf = arr_indexOf;
;

    function __isObj(x) {
        return x != null && typeof x === 'object' && x.constructor === Object;
    }
    if (_src_utils_array === module.exports) {
        // do nothing if
    } else if (__isObj(_src_utils_array) && __isObj(module.exports)) {
        Object.assign(_src_utils_array, module.exports);
    } else {
        _src_utils_array = module.exports;
    }

    ;
}());

// end:source ./ModuleSimplified.js


// source ./ModuleSimplified.js
var _src_utils_fn;
(function () {
    // ensure AMD is not active for the model, so that any UMD exports as commonjs
    var define = null;
    var exports = _src_utils_fn != null ? _src_utils_fn : {};
    var module = { exports: exports };

    "use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.fn_doNothing = exports.fn_proxy = void 0;
function fn_proxy(fn, ctx) {
    return function () {
        fn.apply(ctx, arguments);
    };
}
exports.fn_proxy = fn_proxy;
function fn_doNothing(fn) {
    typeof fn === 'function' && fn();
}
exports.fn_doNothing = fn_doNothing;
;

    function __isObj(x) {
        return x != null && typeof x === 'object' && x.constructor === Object;
    }
    if (_src_utils_fn === module.exports) {
        // do nothing if
    } else if (__isObj(_src_utils_fn) && __isObj(module.exports)) {
        Object.assign(_src_utils_fn, module.exports);
    } else {
        _src_utils_fn = module.exports;
    }

    ;
}());

// end:source ./ModuleSimplified.js


// source ./ModuleSimplified.js
var _src_Events;
(function () {
    // ensure AMD is not active for the model, so that any UMD exports as commonjs
    var define = null;
    var exports = _src_Events != null ? _src_Events : {};
    var module = { exports: exports };

    "use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Events = void 0;
var array_1 = _src_utils_array;
var fn_1 = _src_utils_fn;
var readycollection = [];
var supports = typeof document !== 'undefined' && typeof window !== 'undefined';
function onReady() {
    exports.Events.ready = fn_1.fn_doNothing;
    if (readycollection.length === 0) {
        return;
    }
    (0, array_1.arr_invoke)(readycollection);
    readycollection.length = 0;
}
function bind() {
    if ('onreadystatechange' in document) {
        document.onreadystatechange = function () {
            if (/complete|interactive/g.test(document.readyState) === false) {
                return;
            }
            onReady();
        };
    }
    else if (document.addEventListener) {
        document.addEventListener('DOMContentLoaded', onReady);
    }
    else {
        window.onload = onReady;
    }
}
if (supports) {
    bind();
}
exports.Events = {
    ready: function (callback) {
        if (supports === false) {
            callback();
            return;
        }
        readycollection.unshift(callback);
    }
};
;

    function __isObj(x) {
        return x != null && typeof x === 'object' && x.constructor === Object;
    }
    if (_src_Events === module.exports) {
        // do nothing if
    } else if (__isObj(_src_Events) && __isObj(module.exports)) {
        Object.assign(_src_Events, module.exports);
    } else {
        _src_Events = module.exports;
    }

    ;
}());

// end:source ./ModuleSimplified.js


// source ./ModuleSimplified.js
var _src_utils_object;
(function () {
    // ensure AMD is not active for the model, so that any UMD exports as commonjs
    var define = null;
    var exports = _src_utils_object != null ? _src_utils_object : {};
    var module = { exports: exports };

    "use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.obj_setProperty = exports.obj_getProperty = exports.obj_inherit = void 0;
function obj_inherit(target /* source, ..*/) {
    if (typeof target === 'function') {
        target = target.prototype;
    }
    var i = 1, imax = arguments.length, source, key;
    for (; i < imax; i++) {
        source = typeof arguments[i] === 'function'
            ? arguments[i].prototype
            : arguments[i];
        for (key in source) {
            target[key] = source[key];
        }
    }
    return target;
}
exports.obj_inherit = obj_inherit;
;
function obj_getProperty(obj, property) {
    var chain = property.split('.'), length = chain.length, i = 0;
    for (; i < length; i++) {
        if (obj == null)
            return null;
        obj = obj[chain[i]];
    }
    return obj;
}
exports.obj_getProperty = obj_getProperty;
;
function obj_setProperty(obj, property, value) {
    var chain = property.split('.'), imax = chain.length - 1, i = -1, key;
    while (++i < imax) {
        key = chain[i];
        if (obj[key] == null)
            obj[key] = {};
        obj = obj[key];
    }
    obj[chain[i]] = value;
}
exports.obj_setProperty = obj_setProperty;
;
;

    function __isObj(x) {
        return x != null && typeof x === 'object' && x.constructor === Object;
    }
    if (_src_utils_object === module.exports) {
        // do nothing if
    } else if (__isObj(_src_utils_object) && __isObj(module.exports)) {
        Object.assign(_src_utils_object, module.exports);
    } else {
        _src_utils_object = module.exports;
    }

    ;
}());

// end:source ./ModuleSimplified.js


// source ./ModuleSimplified.js
var _src_utils_tree;
(function () {
    // ensure AMD is not active for the model, so that any UMD exports as commonjs
    var define = null;
    var exports = _src_utils_tree != null ? _src_utils_tree : {};
    var module = { exports: exports };

    "use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.tree_resolveUsage = void 0;
var object_1 = _src_utils_object;
var Routing_1 = _src_Routing;
function tree_resolveUsage(resource, usage, next) {
    var use = [], imax = usage.length, i = -1, obj, path, name, index, parent;
    while (++i < imax) {
        name = path = usage[i];
        index = path.indexOf('.');
        if (index !== -1) {
            name = path.substring(0, index);
            path = path.substring(index + 1);
        }
        parent = use_resolveParent(name, resource.parent, resource);
        if (parent == null)
            return null;
        if (parent.state !== 4) {
            resource.state = 3;
            parent.on(4, next, parent, 'push');
            return null;
        }
        obj = parent.exports;
        if (name !== path)
            obj = (0, object_1.obj_getProperty)(obj, path);
        // if DEBUG
        (typeof obj === 'object' && obj == null)
            && console.warn('<include:use> Used resource has no exports', name, resource.url);
        // endif
        use[i] = obj;
    }
    return use;
}
exports.tree_resolveUsage = tree_resolveUsage;
;
function use_resolveParent(name, resource, initiator) {
    if (resource == null) {
        // if DEBUG
        console.warn('<include> Usage Not Found:', name);
        console.warn('- Ensure to have it included before with the correct alias');
        console.warn('- Initiator Stacktrace:');
        var arr = [], res = initiator;
        while (res != null) {
            arr.push(res.url);
            res = res.parent;
        }
        console.warn(arr.join('\n'));
        // endif
        return null;
    }
    var includes = resource.includes, i = -1, imax = includes.length, include, exports, alias;
    while (++i < imax) {
        include = includes[i];
        alias = include.route.alias || Routing_1.Routes.parseAlias(include.route);
        if (alias === name)
            return include.resource;
    }
    return use_resolveParent(name, resource.parent, initiator);
}
;

    function __isObj(x) {
        return x != null && typeof x === 'object' && x.constructor === Object;
    }
    if (_src_utils_tree === module.exports) {
        // do nothing if
    } else if (__isObj(_src_utils_tree) && __isObj(module.exports)) {
        Object.assign(_src_utils_tree, module.exports);
    } else {
        _src_utils_tree = module.exports;
    }

    ;
}());

// end:source ./ModuleSimplified.js


// source ./ModuleSimplified.js
var _src_models_State;
(function () {
    // ensure AMD is not active for the model, so that any UMD exports as commonjs
    var define = null;
    var exports = _src_models_State != null ? _src_models_State : {};
    var module = { exports: exports };

    "use strict";
/**
 * STATES:
 * 0: Resource Created
 * 1: Loading
 * 2: Loaded - Evaluating
 * 2.5: Paused - Evaluating paused
 * 3: Evaluated - Childs Loading
 * 4: Childs Loaded - Completed
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.State = void 0;
var State;
(function (State) {
    State[State["Unknown"] = -1] = "Unknown";
    State[State["Created"] = 0] = "Created";
    State[State["Loading"] = 1] = "Loading";
    State[State["Evaluating"] = 2] = "Evaluating";
    State[State["Paused"] = 2.5] = "Paused";
    State[State["Evaluated"] = 3] = "Evaluated";
    State[State["AllCompleted"] = 4] = "AllCompleted";
})(State = exports.State || (exports.State = {}));
;

    function __isObj(x) {
        return x != null && typeof x === 'object' && x.constructor === Object;
    }
    if (_src_models_State === module.exports) {
        // do nothing if
    } else if (__isObj(_src_models_State) && __isObj(module.exports)) {
        Object.assign(_src_models_State, module.exports);
    } else {
        _src_models_State = module.exports;
    }

    ;
}());

// end:source ./ModuleSimplified.js


// source ./ModuleSimplified.js
var _src_utils_class_Dfr;
(function () {
    // ensure AMD is not active for the model, so that any UMD exports as commonjs
    var define = null;
    var exports = _src_utils_class_Dfr != null ? _src_utils_class_Dfr : {};
    var module = { exports: exports };

    "use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isDeferred = exports.class_Dfr = void 0;
var class_Dfr = /** @class */ (function () {
    function class_Dfr() {
        this._isAsync = true;
        this._done = null;
        this._fail = null;
        this._always = null;
        this._resolved = null;
        this._rejected = null;
    }
    class_Dfr.prototype.defer = function () {
        this._rejected = null;
        this._resolved = null;
        return this;
    };
    class_Dfr.prototype.isResolved = function () {
        return this._resolved != null;
    };
    class_Dfr.prototype.isRejected = function () {
        return this._rejected != null;
    };
    class_Dfr.prototype.isBusy = function () {
        return this._resolved == null && this._rejected == null;
    };
    class_Dfr.prototype.resolve = function (value) {
        var args = [];
        for (var _i = 1; _i < arguments.length; _i++) {
            args[_i - 1] = arguments[_i];
        }
        var done = this._done, always = this._always;
        this._resolved = arguments;
        dfr_clearListeners(this);
        arr_callOnce(done, this, arguments);
        arr_callOnce(always, this, [this]);
        return this;
    };
    class_Dfr.prototype.reject = function (error) {
        var args = [];
        for (var _i = 1; _i < arguments.length; _i++) {
            args[_i - 1] = arguments[_i];
        }
        var fail = this._fail, always = this._always;
        this._rejected = arguments;
        dfr_clearListeners(this);
        arr_callOnce(fail, this, arguments);
        arr_callOnce(always, this, [this]);
        return this;
    };
    class_Dfr.prototype.then = function (filterSuccess, filterError) {
        var dfr = new class_Dfr();
        var done_ = filterSuccess, fail_ = filterError;
        this
            .done(delegate(dfr, 'resolve', done_))
            .fail(delegate(dfr, 'reject', fail_));
        return dfr;
    };
    class_Dfr.prototype.done = function (callback) {
        if (this._rejected != null) {
            return this;
        }
        return dfr_bind(this, this._resolved, this._done || (this._done = []), callback);
    };
    class_Dfr.prototype.fail = function (callback) {
        if (this._resolved != null) {
            return this;
        }
        return dfr_bind(this, this._rejected, this._fail || (this._fail = []), callback);
    };
    class_Dfr.prototype.always = function (callback) {
        return dfr_bind(this, this._rejected || this._resolved, this._always || (this._always = []), callback);
    };
    class_Dfr.prototype.pipe = function (mix /* ..methods */) {
        var dfr;
        if (typeof mix === 'function') {
            dfr = new class_Dfr();
            var done_ = mix, fail_ = arguments.length > 1
                ? arguments[1]
                : null;
            this
                .done(delegate(dfr, 'resolve', done_))
                .fail(delegate(dfr, 'reject', fail_));
            return dfr;
        }
        dfr = mix;
        var imax = arguments.length, done = imax === 1, fail = imax === 1, i = 0, x;
        while (++i < imax) {
            x = arguments[i];
            switch (x) {
                case 'done':
                    done = true;
                    break;
                case 'fail':
                    fail = true;
                    break;
                default:
                    console.error('Unsupported pipe channel', arguments[i]);
                    break;
            }
        }
        done && this.done(delegate(dfr, 'resolve'));
        fail && this.fail(delegate(dfr, 'reject'));
        function pipe(dfr, method) {
            return function () {
                dfr[method].apply(dfr, arguments);
            };
        }
        return this;
    };
    class_Dfr.prototype.pipeCallback = function () {
        var self = this;
        return function (error) {
            var args = [];
            for (var _i = 1; _i < arguments.length; _i++) {
                args[_i - 1] = arguments[_i];
            }
            if (error != null) {
                self.reject(error);
                return;
            }
            self.resolve.apply(self, args);
        };
    };
    class_Dfr.prototype.catch = function (cb) {
        return this.fail(cb);
    };
    class_Dfr.prototype.finally = function (cb) {
        return this.always(cb);
    };
    class_Dfr.resolve = function () {
        var args = [];
        for (var _i = 0; _i < arguments.length; _i++) {
            args[_i] = arguments[_i];
        }
        var dfr = new class_Dfr();
        return dfr.resolve.apply(dfr, args);
    };
    class_Dfr.reject = function (error) {
        var dfr = new class_Dfr();
        return dfr.reject(error);
    };
    return class_Dfr;
}());
exports.class_Dfr = class_Dfr;
;
// PRIVATE
function delegate(dfr, name, fn) {
    return function () {
        if (fn != null) {
            var override = fn.apply(this, arguments);
            if (override != null && override !== dfr) {
                if (isDeferred(override)) {
                    override.then(delegate(dfr, 'resolve'), delegate(dfr, 'reject'));
                    return;
                }
                dfr[name](override);
                return;
            }
        }
        dfr[name].apply(dfr, arguments);
    };
}
function dfr_bind(dfr, arguments_, listeners, callback) {
    if (callback == null)
        return dfr;
    if (arguments_ != null)
        callback.apply(dfr, arguments_);
    else
        listeners.push(callback);
    return dfr;
}
function dfr_clearListeners(dfr) {
    dfr._done = null;
    dfr._fail = null;
    dfr._always = null;
}
function arr_callOnce(arr, ctx, args) {
    if (arr == null)
        return;
    var imax = arr.length, i = -1, fn;
    while (++i < imax) {
        fn = arr[i];
        if (fn) {
            fn.apply(ctx, args);
        }
    }
    arr.length = 0;
}
function isDeferred(x) {
    return x != null
        && typeof x === 'object'
        && typeof x.then === 'function';
}
exports.isDeferred = isDeferred;
;

    function __isObj(x) {
        return x != null && typeof x === 'object' && x.constructor === Object;
    }
    if (_src_utils_class_Dfr === module.exports) {
        // do nothing if
    } else if (__isObj(_src_utils_class_Dfr) && __isObj(module.exports)) {
        Object.assign(_src_utils_class_Dfr, module.exports);
    } else {
        _src_utils_class_Dfr = module.exports;
    }

    ;
}());

// end:source ./ModuleSimplified.js


// source ./ModuleSimplified.js
var _src_IncludeDeferred;
(function () {
    // ensure AMD is not active for the model, so that any UMD exports as commonjs
    var define = null;
    var exports = _src_IncludeDeferred != null ? _src_IncludeDeferred : {};
    var module = { exports: exports };

    "use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g;
    return g = { next: verb(0), "throw": verb(1), "return": verb(2) }, typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (_) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.IncludeDeferred = void 0;
var Events_1 = _src_Events;
var Routing_1 = _src_Routing;
var Config_1 = _src_Config;
var global_1 = _src_global;
var tree_1 = _src_utils_tree;
var State_1 = _src_models_State;
var Type_1 = _src_models_Type;
var class_Dfr_1 = _src_utils_class_Dfr;
var IncludeDeferred = /** @class */ (function () {
    function IncludeDeferred() {
        this.callbacks = [];
        this.state = State_1.State.Unknown;
        this.response = null;
        this.includes = [];
        // Array: exports
        this._use = null;
        // Array: names
        this._usage = null;
    }
    IncludeDeferred.prototype.on = function (state, callback, sender, mutator) {
        if (sender === void 0) { sender = null; }
        if (this === sender && this.state === State_1.State.Unknown) {
            callback(this);
            return this;
        }
        // this === sender in case when script loads additional
        // resources and there are already parents listeners
        if (mutator == null) {
            mutator = (this.state < State_1.State.Evaluated || this === sender)
                ? 'unshift'
                : 'push';
        }
        state <= this.state ? callback(this) : this.callbacks[mutator]({
            state: state,
            callback: callback
        });
        return this;
    };
    IncludeDeferred.prototype.hasPendingChildren = function () {
        return false;
    };
    IncludeDeferred.prototype.readystatechanged = function (state) {
        if (this.state < state) {
            this.state = state;
        }
        if (this.state === State_1.State.Evaluated) {
            if (this.hasPendingChildren()) {
                return;
            }
            this.state = State_1.State.AllCompleted;
        }
        var currentState = this.state, cbs = this.callbacks, imax = cbs.length, i = -1;
        if (imax === 0) {
            return;
        }
        while (++i < imax) {
            var x = cbs[i];
            if (x == null || x.state > this.state) {
                continue;
            }
            cbs.splice(i, 1);
            imax--;
            i--;
            x.callback(this);
            if (this.state < currentState) {
                break;
            }
        }
    };
    /** assets loaded and DomContentLoaded */
    IncludeDeferred.prototype.ready = function (callback) {
        var _this = this;
        return this.on(State_1.State.AllCompleted, function () {
            Events_1.Events.ready(function () { return _this.resolve(callback); });
        }, this);
    };
    /** assets loaded */
    IncludeDeferred.prototype.done = function (callback) {
        var _this = this;
        return this.on(State_1.State.AllCompleted, function () { return _this.resolve(callback); }, this);
    };
    IncludeDeferred.prototype.then = function (onComplete, onError) {
        this.done(onComplete);
    };
    IncludeDeferred.prototype.resolve = function (callback) {
        return __awaiter(this, void 0, void 0, function () {
            var includes, length, i, x, resource, route, type, _a, alias, responseObj, exp, response, before;
            var _this = this;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        includes = this.includes;
                        length = includes == null
                            ? 0
                            : includes.length;
                        if (!(length > 0)) return [3 /*break*/, 7];
                        i = 0;
                        _b.label = 1;
                    case 1:
                        if (!(i < length)) return [3 /*break*/, 7];
                        x = includes[i];
                        resource = x.resource;
                        route = x.route;
                        type = resource.type;
                        _a = type;
                        switch (_a) {
                            case 'js': return [3 /*break*/, 2];
                            case 'load': return [3 /*break*/, 2];
                            case 'ajax': return [3 /*break*/, 2];
                            case 'mask': return [3 /*break*/, 2];
                            case 'embed': return [3 /*break*/, 2];
                        }
                        return [3 /*break*/, 6];
                    case 2:
                        alias = route.alias || Routing_1.Routes.parseAlias(route);
                        responseObj = type === 'js'
                            ? (this.response)
                            : (this.response[type] || (this.response[type] = {}));
                        if (!(alias != null)) return [3 /*break*/, 5];
                        exp = resource.exports;
                        if (Config_1.cfg.es6Exports && (exp != null && typeof exp === 'object')) {
                            exp = exp.default || exp;
                        }
                        if (!(0, class_Dfr_1.isDeferred)(exp)) return [3 /*break*/, 4];
                        return [4 /*yield*/, exp];
                    case 3:
                        exp = _b.sent();
                        _b.label = 4;
                    case 4:
                        responseObj[alias] = exp;
                        return [3 /*break*/, 6];
                    case 5:
                        console.warn('<includejs> Alias is undefined', resource);
                        return [3 /*break*/, 6];
                    case 6:
                        i++;
                        return [3 /*break*/, 1];
                    case 7:
                        response = this.response || global_1.emptyResponse;
                        if (this._use == null && this._usage != null) {
                            this._use = (0, tree_1.tree_resolveUsage)(this, this._usage, function () {
                                _this.state = State_1.State.AllCompleted;
                                _this.resolve(callback);
                                _this.readystatechanged(State_1.State.AllCompleted);
                            });
                            if (this.state < State_1.State.AllCompleted)
                                return [2 /*return*/];
                        }
                        if (this._use) {
                            callback.apply(null, [response].concat(this._use));
                            return [2 /*return*/];
                        }
                        before = null;
                        if (this.type === Type_1.ResourceType.Js) {
                            before = global.include;
                            global.include = this;
                        }
                        callback(response);
                        if (before != null && global.include === this) {
                            global.include = before;
                        }
                        return [2 /*return*/];
                }
            });
        });
    };
    return IncludeDeferred;
}());
exports.IncludeDeferred = IncludeDeferred;
;
;

    function __isObj(x) {
        return x != null && typeof x === 'object' && x.constructor === Object;
    }
    if (_src_IncludeDeferred === module.exports) {
        // do nothing if
    } else if (__isObj(_src_IncludeDeferred) && __isObj(module.exports)) {
        Object.assign(_src_IncludeDeferred, module.exports);
    } else {
        _src_IncludeDeferred = module.exports;
    }

    ;
}());

// end:source ./ModuleSimplified.js


// source ./ModuleSimplified.js
var _src_Bin;
(function () {
    // ensure AMD is not active for the model, so that any UMD exports as commonjs
    var define = null;
    var exports = _src_Bin != null ? _src_Bin : {};
    var module = { exports: exports };

    "use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.bin_tryReload = exports.bin_remove = exports.bin_removeDelegate = exports.bin = exports.Bin = void 0;
var path_1 = _src_utils_path;
var Config_1 = _src_Config;
exports.Bin = {
    add: function (type, id, resource) {
        exports.bin[type][normalize(id)] = resource;
    },
    find: function (url) {
        var x = find(exports.bin, url);
        return x && x.resource || null;
    },
    remove: function (url) {
        while (true) {
            // clear if has multiple types
            var x = find(exports.bin, url);
            if (x == null)
                break;
            exports.bin[x.type][x.id] = null;
        }
    },
    get: function (type, url) {
        var x = findInType(exports.bin, type, url);
        if (x == null) {
            x = find(exports.bin, url);
        }
        return x && x.resource || null;
    }
};
exports.bin = {
    js: {},
    css: {},
    load: {},
    ajax: {},
    embed: {},
    mask: {}
};
function bin_removeDelegate(url) {
    // use timeout as sys-file-change event is called twice
    var timeout;
    return function () {
        if (timeout) {
            clearTimeout(timeout);
        }
        timeout = setTimeout(function () {
            bin_tryReload(url, function () {
                Config_1.cfg.autoreload && Config_1.cfg.autoreload.fileChanged(url, 'include');
            });
        }, 150);
    };
}
exports.bin_removeDelegate = bin_removeDelegate;
;
function bin_remove(url) {
    var x = find(exports.bin, url);
    if (x == null) {
        console.warn('<include:res:remove> Resource is not in cache', url);
        return null;
    }
    var type = x.type, id = x.id, resource = x.resource;
    if (resource == null) {
        return null;
    }
    if (global.io && global.io.File) {
        global.io.File.clearCache(resource.url);
    }
    exports.bin[type][id] = null;
    var roots = clearParents(exports.bin, resource);
    return {
        resource: resource,
        parents: roots
    };
}
exports.bin_remove = bin_remove;
;
function bin_tryReload(path, callback) {
    var result = bin_remove(path);
    if (result == null) {
        callback(false);
        return;
    }
    var resource = result.resource, parents = result.parents;
    if (parents == null || parents.length === 0) {
        callback(true);
        return;
    }
    var count = parents.length, imax = count, i = -1;
    while (++i < imax) {
        bin_load(resource, parents[i]).done(function () {
            if (--count === 0) {
                callback(true);
            }
        });
    }
}
exports.bin_tryReload = bin_tryReload;
// PRIVATE
function bin_load(resource, parent) {
    parent.exports = null;
    return parent
        .create(resource.type, resource.route, resource.namespace, resource.xpath)
        .resource
        .on(4, parent.childLoaded);
}
function normalize(url) {
    var id = (0, path_1.path_normalize)(url);
    var q = id.indexOf('?');
    if (q !== -1)
        id = id.substring(0, q);
    return id.toLowerCase();
}
function find(bins, url) {
    if (url == null) {
        return null;
    }
    url = normalize(url);
    for (var type in bins) {
        var x = findInType(bins, type, url);
        if (x != null) {
            return x;
        }
    }
    return null;
}
function findInType(bins, type, url) {
    if (url == null || type == null) {
        return null;
    }
    var bin = bins[type];
    if (url in bin) {
        return {
            type: type,
            id: url,
            resource: bin[url]
        };
    }
    url = normalize(url);
    for (var id in bin) {
        if (endsWith(id, url) || endsWith(url, id)) {
            var resource = bin[id];
            if (resource == null) {
                continue;
            }
            return {
                type: type,
                id: id,
                resource: resource
            };
        }
    }
}
function endsWith(str, end) {
    var sL = str.length;
    var eL = end.length;
    return sL >= eL && str.indexOf(end) === str.length - end.length;
}
function findParents(bins, resource) {
    var arr = [];
    for (var type in bins) {
        var bin_1 = bins[type];
        for (var id in bin_1) {
            var res = bin_1[id];
            if (res == null) {
                continue;
            }
            var children = res.includes;
            if (children == null) {
                continue;
            }
            for (var i = 0; i < children.length; i++) {
                var child = children[i];
                if (child.resource.url === resource.url) {
                    arr.push({ resource: res, id: id, type: type });
                    break;
                }
            }
        }
    }
    return arr;
}
function clearParents(bins, resource, roots, handled) {
    if (roots === void 0) { roots = []; }
    if (handled === void 0) { handled = []; }
    if (handled.indexOf(resource.url) > -1) {
        return roots;
    }
    var parents = findParents(bins, resource);
    if (parents.length === 0) {
        roots.push(resource);
        return roots;
    }
    parents.forEach(function (x) {
        bins[x.type][x.id] = null;
        clearParents(bins, x.resource, roots, handled);
        handled.push(x.resource.url);
    });
}
;

    function __isObj(x) {
        return x != null && typeof x === 'object' && x.constructor === Object;
    }
    if (_src_Bin === module.exports) {
        // do nothing if
    } else if (__isObj(_src_Bin) && __isObj(module.exports)) {
        Object.assign(_src_Bin, module.exports);
    } else {
        _src_Bin = module.exports;
    }

    ;
}());

// end:source ./ModuleSimplified.js


// source ./ModuleSimplified.js
var _src_Helper;
(function () {
    // ensure AMD is not active for the model, so that any UMD exports as commonjs
    var define = null;
    var exports = _src_Helper != null ? _src_Helper : {};
    var module = { exports: exports };

    "use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Helper = void 0;
var Config_1 = _src_Config;
var global_1 = _src_global;
var class_Dfr_1 = _src_utils_class_Dfr;
exports.Helper = {
    reportError: function (e) {
        console.error('IncludeJS Error:', e, e.message, e.url);
        global_1.handler.onerror && global_1.handler.onerror(e);
    },
    XHR: function (resource, callback) {
        var xhr = new global_1.refs.XMLHttpRequest();
        xhr.onreadystatechange = function () {
            if (xhr.readyState === 4) {
                callback === null || callback === void 0 ? void 0 : callback(resource, xhr.responseText);
            }
        };
        var url = typeof resource === 'object' ? resource.url : resource;
        var async = Config_1.cfg.sync === true ? false : true;
        if (global_1.isBrowser && Config_1.cfg.version) {
            url += (url.indexOf('?') === -1 ? '?' : '&') + 'v=' + Config_1.cfg.version;
        }
        if (url[0] === '/' && Config_1.cfg.lockedToFolder === true) {
            url = url.substring(1);
        }
        xhr.addEventListener('error', function (err) {
            if (typeof resource !== 'string') {
                resource.error = err;
            }
        });
        xhr.open('GET', url, async);
        xhr.send();
    },
    XHR_LOAD: function (url, callback) {
        var xhr = new global_1.refs.XMLHttpRequest();
        var dfr = callback == null
            ? new class_Dfr_1.class_Dfr()
            : null;
        xhr.onreadystatechange = function () {
            if (xhr.readyState !== 4) {
                return;
            }
            var body = xhr.responseText;
            var headers = xhr.getAllResponseHeaders();
            var status = xhr.status;
            if (status !== 200) {
                dfr === null || dfr === void 0 ? void 0 : dfr.resolve({
                    body: body,
                    status: status,
                    headers: headers,
                });
                callback === null || callback === void 0 ? void 0 : callback(status);
                return;
            }
            dfr === null || dfr === void 0 ? void 0 : dfr.resolve({
                body: body,
                status: status,
                headers: headers,
            });
            callback === null || callback === void 0 ? void 0 : callback(null, body);
        };
        xhr.open('GET', url, Config_1.cfg.sync === true ? false : true);
        xhr.send();
        return dfr;
    }
};
;

    function __isObj(x) {
        return x != null && typeof x === 'object' && x.constructor === Object;
    }
    if (_src_Helper === module.exports) {
        // do nothing if
    } else if (__isObj(_src_Helper) && __isObj(module.exports)) {
        Object.assign(_src_Helper, module.exports);
    } else {
        _src_Helper = module.exports;
    }

    ;
}());

// end:source ./ModuleSimplified.js


// source ./ModuleSimplified.js
var _src_PathResolver;
(function () {
    // ensure AMD is not active for the model, so that any UMD exports as commonjs
    var define = null;
    var exports = _src_PathResolver != null ? _src_PathResolver : {};
    var module = { exports: exports };

    "use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g;
    return g = { next: verb(0), "throw": verb(1), "return": verb(2) }, typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (_) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NodeModulePaths = exports.PathResolver = void 0;
var path_1 = _src_utils_path;
var Helper_1 = _src_Helper;
var Type_1 = _src_models_Type;
var Routing_1 = _src_Routing;
var global_1 = _src_global;
exports.PathResolver = {
    configMap: function (map) {
        for (var key in map) {
            var value = map[key];
            _map[key] = typeof value === 'string'
                ? { path: value }
                : value;
        }
    },
    configRewrites: function (rewrites) {
        for (var key in rewrites) {
            _rewrites[key] = rewrites[key];
        }
    },
    configNpm: function (modules) {
        modules.forEach(function (name) { return _npm[name] = 1; });
    },
    configExt: function (config) {
        var def = config.def;
        var types = config.types;
        for (var key in def) {
            _ext[key] = def[key];
        }
        for (var key in types) {
            _extTypes[key] = types[key];
        }
    },
    resolveBasic: function (path_, type, parent) {
        var path = map(path_).path;
        if (type === 'js' && isNodeModuleResolution(path) || path.includes('!')) {
            return path;
        }
        var i = path.indexOf('/');
        var namespace = path.substring(0, i);
        if (Routing_1.Routes.has(namespace)) {
            var template = path.substring(i + 1);
            var info = Routing_1.Routes.resolve(namespace, template);
            path = info.path;
        }
        path = (0, path_1.path_resolveUrl)(path, parent);
        var rewritten = rewrite(path);
        if (rewritten != null) {
            path = exports.PathResolver.resolveBasic(rewritten, type, parent);
        }
        return ensureExtension(path, type);
    },
    resolveBasicWithData: function (path_, type, parent) {
        var _a, _b;
        var mapped1 = map(path_);
        var path = exports.PathResolver.resolveBasic(path_, type, parent);
        var mapped2 = map(path);
        var data = {
            path: path,
            module: (_b = (_a = mapped1 === null || mapped1 === void 0 ? void 0 : mapped1.module) !== null && _a !== void 0 ? _a : mapped2 === null || mapped2 === void 0 ? void 0 : mapped2.module) !== null && _b !== void 0 ? _b : (path.includes('/esm/') ? 'import' : null)
        };
        return data;
    },
    isNpm: isNodeModuleResolution,
    getType: getTypeForPath,
    resolveNpm: function (path_, type, parent, cb) {
        var path = map(path_).path;
        if ((0, path_1.path_hasExtension)(path)) {
            cb(null, path);
            return;
        }
        if (type === 'js') {
            if (isNodeModuleResolution(path)) {
                var parentsPath = parent && parent.location;
                if (!parentsPath || parentsPath === '/') {
                    parentsPath = (0, path_1.path_resolveCurrent)();
                }
                nodeModuleResolve(parentsPath, path, cb);
                return;
            }
        }
        if ((0, path_1.path_hasExtension)(path) === false) {
            path += '.' + _ext[type];
        }
        cb(null, path);
    },
    isNodeNative: function (path) {
        return _nodeBuiltIns.indexOf(path) !== -1 || path.startsWith('node:');
    }
};
var _map = Object.create(null);
var _npm = Object.create(null);
var _rewrites = Object.create(null);
var _ext = {
    'js': 'js',
    'css': 'css',
    'mask': 'mask'
};
var _extTypes = {
    'js': Type_1.ResourceType.Js,
    'mjs': Type_1.ResourceType.Js,
    'cjs': Type_1.ResourceType.Js,
    'es6': Type_1.ResourceType.Js,
    'ts': Type_1.ResourceType.Js,
    'css': Type_1.ResourceType.Css,
    'less': Type_1.ResourceType.Css,
    'scss': Type_1.ResourceType.Css,
    'mask': Type_1.ResourceType.Mask,
    'json': Type_1.ResourceType.Load,
    'yml': Type_1.ResourceType.Load
};
var _nodeBuiltIns = [
    "assert",
    "async_hooks",
    "buffer",
    "child_process",
    "cluster",
    "console",
    "constants",
    "crypto",
    "dgram",
    "dns",
    "domain",
    "events",
    "fs",
    "http",
    "http2",
    "https",
    "inspector",
    "module",
    "net",
    "os",
    "path",
    "perf_hooks",
    "process",
    "punycode",
    "querystring",
    "readline",
    "repl",
    "stream",
    "string_decoder",
    "timers",
    "tls",
    "tty",
    "url",
    "util",
    "v8",
    "vm",
    "zlib"
];
function map(path) {
    var _a;
    return (_a = _map[path]) !== null && _a !== void 0 ? _a : { path: path };
}
function rewrite(path) {
    for (var key in _rewrites) {
        if (path.endsWith(key)) {
            return _rewrites[key];
        }
    }
    return null;
}
function isNodeModuleResolution(path) {
    var aliasIdx = path.indexOf('::');
    if (aliasIdx > -1) {
        path = path.substring(0, aliasIdx);
    }
    if (path in _npm) {
        return true;
    }
    // npm name
    var rgx_ROOT = /^@?[\w\-_]+$/;
    // npm name with path or npm organization with name and/or path
    var rgx_withPath = /^(@?[\w_]+[\w\-_\.]*)(\/[\w\-_$]+)+$/;
    var isNpm = rgx_ROOT.test(path) || rgx_withPath.test(path);
    if (isNpm === false) {
        return false;
    }
    // if namespace is present, most likely is not the npm package.
    var namespace = path.substring(0, path.indexOf('/'));
    return Routing_1.Routes.routes[namespace] == null;
}
var dir;
(function (dir) {
    function getRoot(dirpath) {
        var end = dirpath.indexOf('/');
        if (end === -1) {
            end = dirpath.length;
        }
        return dirpath.substring(0, end);
    }
    dir.getRoot = getRoot;
    function getName(dirpath) {
        var lastIndexOf = null;
        if (dirpath.endsWith('/')) {
            lastIndexOf = dirpath.length - 2;
        }
        var start = dirpath.lastIndexOf(dirpath, lastIndexOf);
        return dirpath.substring(start + 1, lastIndexOf);
    }
    dir.getName = getName;
    function trimStart(path) {
        return path.replace(/^\/+/, '');
    }
    dir.trimStart = trimStart;
    function trimEnd(path) {
        return path.replace(/\/+$/, '');
    }
    dir.trimEnd = trimEnd;
})(dir || (dir = {}));
var NodeModulePaths;
(function (NodeModulePaths) {
    function getPaths(currentPath, packageName) {
        var paths = [];
        var pckg = "/node_modules/".concat(packageName, "/package.json");
        if (global_1.isBrowser) {
            paths.push(pckg);
        }
        var dir = (0, path_1.path_getDir)(currentPath);
        while (true) {
            var path = (0, path_1.path_combine)(dir, pckg);
            paths.push(path);
            var next = (0, path_1.path_cdUp)(dir);
            if (next === dir) {
                break;
            }
            dir = next;
        }
        return paths;
    }
    NodeModulePaths.getPaths = getPaths;
})(NodeModulePaths = exports.NodeModulePaths || (exports.NodeModulePaths = {}));
function nodeModuleResolve(current_, path, cb) {
    return __awaiter(this, void 0, void 0, function () {
        var name, resource, subname, paths, loaderType, i, path_2, resp, json, text, main;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    name = dir.getRoot(path);
                    resource = dir.trimStart(path.substring(name.length));
                    if (name.startsWith('@')) {
                        subname = dir.getRoot(resource);
                        resource = dir.trimStart(resource.substring(subname.length));
                        name = "".concat(name, "/").concat(subname);
                    }
                    paths = NodeModulePaths.getPaths(current_, name);
                    loaderType = null;
                    i = 0;
                    _a.label = 1;
                case 1:
                    if (!(i < paths.length)) return [3 /*break*/, 4];
                    path_2 = paths[i];
                    return [4 /*yield*/, Helper_1.Helper.XHR_LOAD(path_2)];
                case 2:
                    resp = _a.sent();
                    if (resp.status !== 200) {
                        return [3 /*break*/, 3];
                    }
                    if (!resource) {
                        json = void 0;
                        text = resp.body;
                        if (typeof text === 'string') {
                            json = JSON.parse(text);
                        }
                        else {
                            json = text;
                        }
                        resource = global_1.isBrowser && json.browser ? json.browser : json.main;
                        if (json.type === 'module') {
                            loaderType = 'import';
                        }
                    }
                    if ((0, path_1.path_hasExtension)(resource) === false) {
                        resource += '.js';
                    }
                    main = (0, path_1.path_combine)(path_2.replace('package.json', ''), resource);
                    cb(null, main, loaderType);
                    return [2 /*return*/];
                case 3:
                    i++;
                    return [3 /*break*/, 1];
                case 4:
                    cb('Not found');
                    return [2 /*return*/];
            }
        });
    });
}
function nodeModuleResolveOld(current_, path, cb) {
    var name = /^(@?[\w\-]+)/.exec(path)[0];
    var resource = path.substring(name.length + 1);
    if (resource && (0, path_1.path_hasExtension)(resource) === false) {
        resource += '.js';
    }
    var current = current_.replace(/[^\/]+\.[\w]{1,8}$/, '');
    function check() {
        var dir = (0, path_1.path_combine)(current, '/node_modules/', name, '/');
        var filename = dir + 'package.json';
        Helper_1.Helper.XHR_LOAD(filename, function (error, text) {
            var json;
            if (text) {
                if (typeof text === 'string') {
                    try {
                        json = JSON.parse(text);
                    }
                    catch (error) { }
                }
                else {
                    json = text;
                }
            }
            if (error != null || json == null) {
                var next = current.replace(/[^\/]+\/?$/, '');
                if (next === current) {
                    cb('Not found');
                    return;
                }
                current = next;
                check();
                return;
            }
            if (resource) {
                cb(null, (0, path_1.path_combine)(dir, resource));
                return;
            }
            var main = global_1.isBrowser && json.browser ? json.browser : json.main;
            if (main) {
                combineMain(dir, main, cb);
                return;
            }
            cb(null, dir + 'index.js');
        });
    }
    check();
}
function ensureExtension(path, type) {
    if ((0, path_1.path_hasExtension)(path)) {
        var ext_1 = (0, path_1.path_getExtension)(path);
        if (type !== 'js' || ext_1 in _extTypes) {
            // For scripts we return only if the extension is known.
            return path;
        }
    }
    var ext = _ext[type];
    if (ext == null) {
        console.warn('Extension is not defined for ' + type);
        return path;
    }
    var i = path.indexOf('?');
    if (i === -1) {
        return path + '.' + ext;
    }
    return path.substring(0, i) + '.' + ext + path.substring(i);
}
function getTypeForPath(path_) {
    var aliasIdx = path_.indexOf('::');
    if (aliasIdx > -1) {
        path_ = path_.substring(0, aliasIdx);
    }
    if (isNodeModuleResolution(path_)) {
        return Type_1.ResourceType.Js;
    }
    var path = map(path_).path;
    var match = /\.([\w]{1,8})($|\?|:)/.exec(path);
    if (match === null) {
        return _extTypes.js;
    }
    var ext = match[1];
    var type = _extTypes[ext];
    return type || Type_1.ResourceType.Load;
}
function combineMain(dir, fileName, cb) {
    var path = (0, path_1.path_combine)(dir, fileName);
    if ((0, path_1.path_hasExtension)(path)) {
        cb(null, path);
        return;
    }
    var url = path + '.js';
    Helper_1.Helper.XHR_LOAD(url, function (error, text) {
        if (error == null) {
            cb(null, url);
            return;
        }
        url = path + '/index.js';
        Helper_1.Helper.XHR_LOAD(url, function (error, text) {
            if (error == null) {
                cb(null, url);
                return;
            }
            cb('Entry File does not exist: ' + fileName + ' in ' + dir);
        });
    });
}
;

    function __isObj(x) {
        return x != null && typeof x === 'object' && x.constructor === Object;
    }
    if (_src_PathResolver === module.exports) {
        // do nothing if
    } else if (__isObj(_src_PathResolver) && __isObj(module.exports)) {
        Object.assign(_src_PathResolver, module.exports);
    } else {
        _src_PathResolver = module.exports;
    }

    ;
}());

// end:source ./ModuleSimplified.js


// source ./ModuleSimplified.js
var _src_utils_res;
(function () {
    // ensure AMD is not active for the model, so that any UMD exports as commonjs
    var define = null;
    var exports = _src_utils_res != null ? _src_utils_res : {};
    var module = { exports: exports };

    "use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.res_setState = exports.res_groupByType = void 0;
var PathResolver_1 = _src_PathResolver;
function res_groupByType(arr) {
    var pckg = {}, imax = arr.length, i = -1;
    while (++i < imax) {
        var path = arr[i];
        var type = PathResolver_1.PathResolver.getType(path);
        append(pckg, type, path);
    }
    return pckg;
}
exports.res_groupByType = res_groupByType;
;
function res_setState(res, state) {
    if (typeof res.state === 'number' && res.state >= state) {
        return;
    }
    res.state = state;
}
exports.res_setState = res_setState;
function append(pckg, type, path) {
    var arr = pckg[type];
    if (arr == null) {
        arr = pckg[type] = [];
    }
    arr.push(path);
}
;

    function __isObj(x) {
        return x != null && typeof x === 'object' && x.constructor === Object;
    }
    if (_src_utils_res === module.exports) {
        // do nothing if
    } else if (__isObj(_src_utils_res) && __isObj(module.exports)) {
        Object.assign(_src_utils_res, module.exports);
    } else {
        _src_utils_res = module.exports;
    }

    ;
}());

// end:source ./ModuleSimplified.js


// source ./ModuleSimplified.js
var _src_ScriptStack;
(function () {
    // ensure AMD is not active for the model, so that any UMD exports as commonjs
    var define = null;
    var exports = _src_ScriptStack != null ? _src_ScriptStack : {};
    var module = { exports: exports };

    "use strict";
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g;
    return g = { next: verb(0), "throw": verb(1), "return": verb(2) }, typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (_) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ScriptStack = void 0;
var Config_1 = _src_Config;
var Helper_1 = _src_Helper;
var global_1 = _src_global;
var res_1 = _src_utils_res;
var class_Dfr_1 = _src_utils_class_Dfr;
var State_1 = _src_models_State;
var head;
var currentResource;
var stack = [];
var completeAllCbs = [];
var isPaused = false;
var Loaders;
(function (Loaders) {
    function ensureType(resource) {
        var loaderType = resource.loaderType;
        if (loaderType == null) {
            if (!Config_1.cfg.eval) {
                loaderType = 'embed';
            }
            else {
                loaderType = 'eval';
            }
            resource.loaderType = loaderType;
        }
        return loaderType;
    }
    Loaders.ensureType = ensureType;
    function byEmbed(resource, callback) {
        return __awaiter(this, void 0, void 0, function () {
            var url, tag;
            return __generator(this, function (_a) {
                url = resource.url;
                if (Config_1.cfg.version) {
                    url += (url.indexOf('?') === -1 ? '?' : '&') + 'v=' + Config_1.cfg.version;
                }
                if (url[0] === '/' && Config_1.cfg.lockedToFolder === true) {
                    url = url.substring(1);
                }
                tag = document.createElement('script');
                tag.type = 'text/javascript';
                tag.src = url;
                if ('onreadystatechange' in tag) {
                    tag.onreadystatechange = function () {
                        if (this.readyState === 'complete' || this.readyState === 'loaded') {
                            callback();
                        }
                    };
                }
                else {
                    tag.onload = tag.onerror = callback;
                }
                if (head == null) {
                    head = document.getElementsByTagName('head')[0];
                }
                head.appendChild(tag);
                return [2 /*return*/];
            });
        });
    }
    Loaders.byEmbed = byEmbed;
    function byEval(resource, callback) {
        SourceLoader.load(resource, function () {
            currentResource = resource;
            currentResource.state = Config_1.cfg.sync ? 3 : 1;
            global.include = resource;
            global_1.refs.evaluate(resource.source, resource);
            callback();
        });
    }
    Loaders.byEval = byEval;
    function byImport(resource, callback) {
        import(resource.url).then(function (result) {
            if (Config_1.cfg.esModuleInterop) {
                result = __assign({ __esModule: true }, (result !== null && result !== void 0 ? result : {}));
            }
            resource.exports = result;
            resource.response = result;
            callback();
        }, function (error) {
            var _a, _b;
            console.error('Not Loaded:', resource.url, error === null || error === void 0 ? void 0 : error.message);
            console.error('- Initiator:', (_b = (_a = resource.parent) === null || _a === void 0 ? void 0 : _a.url) !== null && _b !== void 0 ? _b : '<root resource>');
            resource.error = error;
            callback();
        });
    }
    Loaders.byImport = byImport;
})(Loaders || (Loaders = {}));
function stackRemove(resource) {
    var imax = stack.length, i = -1;
    while (++i < imax) {
        if (stack[i] === resource) {
            stack.splice(i, 1);
            return;
        }
    }
}
function trigger_complete() {
    if (completeAllCbs.length === 0) {
        return;
    }
    var arr = completeAllCbs;
    completeAllCbs = [];
    for (var i = 0; i < arr.length; i++) {
        arr[i]();
    }
}
function tickStack() {
    if (isPaused) {
        return;
    }
    if (stack.length === 0) {
        trigger_complete();
        return;
    }
    if (currentResource != null) {
        return;
    }
    var resource = stack[0];
    if (resource.state === State_1.State.AllCompleted) {
        onResourceLoaded(resource);
        return;
    }
    currentResource = resource;
    currentResource.state = 1;
    global.include = resource;
    var loaderType = resource.loaderType;
    if (loaderType === 'embed') {
        Loaders.byEmbed(resource, function () { return onResourceLoaded(resource); });
        return;
    }
    if (loaderType === 'eval') {
        Loaders.byEval(resource, function () { return onResourceLoaded(resource); });
        return;
    }
    if (loaderType === 'import') {
        Loaders.byImport(resource, function () { return onResourceLoaded(resource); });
        return;
    }
    throw new Error("Invalid type ".concat(loaderType));
}
function onResourceLoaded(resource) {
    stackRemove(resource);
    if (resource.state !== 2.5) {
        resource.readystatechanged(3);
    }
    currentResource = null;
    tickStack();
}
exports.ScriptStack = {
    load: function (resource, parent) {
        var loaderType = Loaders.ensureType(resource);
        if (loaderType === 'eval') {
            SourceLoader.prefetch(resource);
            if (Config_1.cfg.sync === true) {
                Loaders.byEval(resource, function () {
                    resource.readystatechanged(3);
                });
                tickStack();
                return;
            }
        }
        exports.ScriptStack.add(resource, parent);
        tickStack();
    },
    add: function (resource, parent) {
        if (resource.priority === 1) {
            stack.unshift(resource);
            return;
        }
        if (parent == null) {
            stack.push(resource);
            return;
        }
        var imax = stack.length;
        var i = -1;
        // move close to parent
        while (++i < imax) {
            if (stack[i] === parent) {
                stack.splice(i, 0, resource);
                return;
            }
        }
        // was still not added
        stack.push(resource);
    },
    /* Move resource in stack close to parent */
    moveToParent: function (resource, parent) {
        var length = stack.length, parentIndex = -1, resourceIndex = -1, i;
        for (i = 0; i < length; i++) {
            if (stack[i] === resource) {
                resourceIndex = i;
                break;
            }
        }
        if (resourceIndex === -1) {
            return;
        }
        for (i = 0; i < length; i++) {
            if (stack[i] === parent) {
                parentIndex = i;
                break;
            }
        }
        if (parentIndex === -1) {
            return;
        }
        if (resourceIndex < parentIndex) {
            return;
        }
        stack.splice(resourceIndex, 1);
        stack.splice(parentIndex, 0, resource);
    },
    pause: function () {
        isPaused = true;
    },
    resume: function () {
        isPaused = false;
        if (currentResource != null)
            return;
        this.touch();
    },
    touch: function () {
        tickStack();
    },
    complete: function (callback) {
        if (isPaused !== true && stack.length === 0) {
            callback();
            return;
        }
        completeAllCbs.push(callback);
    }
};
var SourceLoader;
(function (SourceLoader) {
    var progress = [];
    function prefetch(resource) {
        load(resource);
    }
    SourceLoader.prefetch = prefetch;
    function load(resource, callback) {
        if (resource.source) {
            if (resource.state <= 2) {
                resource.state = 2;
            }
            callback === null || callback === void 0 ? void 0 : callback();
        }
        var dfr = doLoad(resource);
        if (callback) {
            dfr.then(function (source) {
                resource.source = source;
                (0, res_1.res_setState)(resource, 2);
                delete progress[resource.url];
                callback(resource);
            }, function (err) {
                throw err;
            });
        }
    }
    SourceLoader.load = load;
    function doLoad(resource) {
        var dfr = progress[resource.url];
        if (dfr) {
            return dfr;
        }
        dfr = progress[resource.url] = new class_Dfr_1.class_Dfr();
        Helper_1.Helper.XHR(resource, function (resource, response) {
            var _a, _b;
            if (!response) {
                console.error('Not Loaded:', resource.url);
                console.error('- Initiator:', (_b = (_a = resource.parent) === null || _a === void 0 ? void 0 : _a.url) !== null && _b !== void 0 ? _b : '<root resource>');
                if (resource.error) {
                    console.error(resource.error);
                }
            }
            dfr.resolve(response);
        });
        return dfr;
    }
})(SourceLoader || (SourceLoader = {}));
;

    function __isObj(x) {
        return x != null && typeof x === 'object' && x.constructor === Object;
    }
    if (_src_ScriptStack === module.exports) {
        // do nothing if
    } else if (__isObj(_src_ScriptStack) && __isObj(module.exports)) {
        Object.assign(_src_ScriptStack, module.exports);
    } else {
        _src_ScriptStack = module.exports;
    }

    ;
}());

// end:source ./ModuleSimplified.js


// source ./ModuleSimplified.js
var _src_Include;
(function () {
    // ensure AMD is not active for the model, so that any UMD exports as commonjs
    var define = null;
    var exports = _src_Include != null ? _src_Include : {};
    var module = { exports: exports };

    "use strict";
var __extends = (this && this.__extends) || (function () {
    var extendStatics = function (d, b) {
        extendStatics = Object.setPrototypeOf ||
            ({ __proto__: [] } instanceof Array && function (d, b) { d.__proto__ = b; }) ||
            function (d, b) { for (var p in b) if (Object.prototype.hasOwnProperty.call(b, p)) d[p] = b[p]; };
        return extendStatics(d, b);
    };
    return function (d, b) {
        if (typeof b !== "function" && b !== null)
            throw new TypeError("Class extends value " + String(b) + " is not a constructor or null");
        extendStatics(d, b);
        function __() { this.constructor = d; }
        d.prototype = b === null ? Object.create(b) : (__.prototype = b.prototype, new __());
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.Include = void 0;
var Type_1 = _src_models_Type;
var IncludeDeferred_1 = _src_IncludeDeferred;
var global_1 = _src_global;
var Config_1 = _src_Config;
var Routing_1 = _src_Routing;
var Bin_1 = _src_Bin;
var path_1 = _src_utils_path;
var CustomLoader_1 = _src_CustomLoader;
var Helper_1 = _src_Helper;
var ScriptStack_1 = _src_ScriptStack;
var Resource_1 = _src_Resource;
var global_2 = _src_global;
var Include = /** @class */ (function (_super) {
    __extends(Include, _super);
    function Include() {
        var _this = _super !== null && _super.apply(this, arguments) || this;
        _this.isBrowser = global_1.isBrowser;
        _this.isNode = global_1.isNode;
        _this.isRoot = false;
        _this.Lib = global_1.IncludeLib;
        _this.bin_tryReload = Bin_1.bin_tryReload;
        _this.bin_remove = Bin_1.bin_remove;
        return _this;
    }
    Include.prototype.setCurrent = function (data) {
        var url = data.url, resource = this.getResourceById(url, Type_1.ResourceType.Js);
        if (resource == null) {
            if (url[0] === '/' && this.base)
                url = this.base + url.substring(1);
            resource = new Resource_1.Resource('js', { path: url }, data.namespace, null, null, url);
        }
        if (resource.state < 3) {
            console.error("<include> Resource should be loaded", data);
        }
        if (data.aliases) {
            data.aliases.forEach(function (alias) {
                Bin_1.Bin.add(Type_1.ResourceType.Js, alias, resource);
            });
        }
        /**@TODO - probably state should be changed to 2 at this place */
        resource.state = 3;
        global_2.global.include = resource;
        return resource;
    };
    Include.prototype.cfg = function (a, b) {
        return Config_1.cfg.call(this, a, b);
    };
    Include.prototype.routes = function (mix) {
        if (mix == null) {
            return Routing_1.Routes.getRoutes();
        }
        if (arguments.length === 2) {
            Routing_1.Routes.register(mix, arguments[1]);
            return this;
        }
        for (var key in mix) {
            Routing_1.Routes.register(key, mix[key]);
        }
        return this;
    };
    Include.prototype.promise = function (namespace) {
        var arr = namespace.split('.');
        var obj = global_2.global;
        while (arr.length) {
            var key = arr.shift();
            obj = obj[key] || (obj[key] = {});
        }
        return obj;
    };
    /** @TODO - `id` property seems to be unsed and always equal to `url` */
    Include.prototype.register = function (_bin) {
        var base = this.base;
        function transform(info) {
            if (base == null)
                return info;
            if (info.url[0] === '/') {
                info.url = base + info.url.substring(1);
            }
            if (info.parent[0] === '/') {
                info.parent = base + info.parent.substring(1);
            }
            info.id = info.url;
            return info;
        }
        for (var key in _bin) {
            var infos = _bin[key];
            var imax = infos.length;
            var i = -1;
            while (++i < imax) {
                var info = transform(infos[i]);
                var id = info.url;
                var url = info.url;
                var namespace = info.namespace;
                var parent = info.parent && Bin_1.Bin.find(info.parent);
                var resource = new Resource_1.Resource();
                var state = info.state;
                if (!id || !url) {
                    continue;
                }
                if (url) {
                    if (url[0] === '/') {
                        url = url.substring(1);
                    }
                    resource.location = (0, path_1.path_getDir)(url);
                }
                resource.state = state == null
                    ? (key === 'js' ? 3 : 4)
                    : state;
                resource.namespace = namespace;
                resource.type = key;
                resource.url = url || id;
                resource.parent = parent;
                resource.base = parent && parent.base || base;
                switch (key) {
                    case 'load':
                    case 'lazy':
                        var query = '[data-bundler-path="/' + url + '"]';
                        var bags = global_1.IncludeLib.loadBags, j = bags.length, el = null;
                        while (--j > -1 && el == null) {
                            if (bags[j] == null)
                                continue;
                            el = bags[j].querySelector(query);
                        }
                        if (el == null) {
                            console.error('"%s" Data was not embedded into html', id);
                            break;
                        }
                        resource.exports = el.innerHTML;
                        if (CustomLoader_1.CustomLoader.exists(resource)) {
                            resource.state = 3;
                            CustomLoader_1.CustomLoader.load(resource, CustomLoader_onComplete);
                        }
                        break;
                }
                Bin_1.Bin.add(key, id, resource);
            }
        }
        function CustomLoader_onComplete(resource, response) {
            resource.exports = response;
            resource.readystatechanged(4);
        }
    };
    /**
     *    Create new Resource Instance,
     *    as sometimes it is necessary to call include. on new empty context
     */
    Include.prototype.instance = function (url, parent) {
        return Include.instance(url, parent);
    };
    Include.instance = function (url, parent) {
        if (url == null) {
            var resource_1 = new Include();
            resource_1.isRoot = true;
            resource_1.state = 4;
            return resource_1;
        }
        var resource = new Resource_1.Resource('js');
        resource.state = 4;
        resource.url = (0, path_1.path_resolveUrl)(url, parent);
        resource.location = (0, path_1.path_getDir)(resource.url);
        resource.parent = parent;
        resource.isRoot = true;
        return resource;
    };
    Include.prototype.noConflict = function () {
        (0, global_2.noConflict)();
    };
    Include.prototype.getResource = function (url, type) {
        if (this.base && url[0] === '/')
            url = this.base + url.substring(1);
        return this.getResourceById(url, type);
    };
    Include.prototype.getResourceById = function (url, type) {
        var _res = Bin_1.Bin.get(type, url);
        if (_res != null)
            return _res;
        if (this.base && url[0] === '/') {
            _res = Bin_1.Bin.get(type, (0, path_1.path_combine)(this.base, url));
            if (_res != null)
                return _res;
        }
        if (this.base && this.location) {
            _res = Bin_1.Bin.get(type, (0, path_1.path_combine)(this.base, this.location, url));
            if (_res != null)
                return _res;
        }
        if (this.location) {
            _res = Bin_1.Bin.get(null, (0, path_1.path_combine)(this.location, url));
            if (_res != null)
                return _res;
        }
        return null;
    };
    Include.prototype.getResources = function () {
        return Bin_1.bin;
    };
    Include.prototype.removeFromCache = function (path) {
        Bin_1.Bin.remove(path);
    };
    Include.prototype.plugin = function (pckg, callback) {
        var urls = [], length = 0, j = 0, i = 0, onload = function (url, response) {
            j++;
            embedPlugin(response);
            if (j === length - 1 && callback) {
                callback();
                callback = null;
            }
        };
        Routing_1.Routes.each(null, pckg, function (namespace, route) {
            urls.push(route.path[0] === '/' ? route.path.substring(1) : route.path);
        });
        length = urls.length;
        for (; i < length; i++) {
            Helper_1.Helper.XHR(urls[i], onload);
        }
        return this;
    };
    Include.prototype.client = function () {
        if (Config_1.cfg.server === true)
            stub_freeze(this);
        return this;
    };
    Include.prototype.server = function () {
        if (Config_1.cfg.server !== true)
            stub_freeze(this);
        return this;
    };
    Include.prototype.use = function () {
        var args = [];
        for (var _i = 0; _i < arguments.length; _i++) {
            args[_i] = arguments[_i];
        }
        if (this.parent == null) {
            console.error('<include.use> Parent resource is undefined');
            return this;
        }
        this._usage = args;
        return this;
    };
    Include.prototype.pauseStack = function () {
        return ScriptStack_1.ScriptStack.pause();
    };
    Include.prototype.resumeStack = function () {
        return ScriptStack_1.ScriptStack.resume();
    };
    Include.prototype.allDone = function (callback) {
        ScriptStack_1.ScriptStack.complete(function () {
            var pending = include.getPending(), await_ = pending.length;
            if (await_ === 0) {
                callback();
                return;
            }
            var i = -1, imax = await_;
            while (++i < imax) {
                pending[i].on(4, check, null, 'push');
            }
            function check() {
                if (--await_ < 1)
                    callback();
            }
        });
    };
    Include.prototype.getPending = function (type) {
        var resources = [], res, key, id;
        for (key in Bin_1.bin) {
            if (key === 'all' || (type != null && type !== key))
                continue;
            for (id in Bin_1.bin[key]) {
                res = Bin_1.bin[key][id];
                if (res.state < 4)
                    resources.push(res);
            }
        }
        return resources;
    };
    Include.prototype.js = function () {
        var _a;
        var args = [];
        for (var _i = 0; _i < arguments.length; _i++) {
            args[_i] = arguments[_i];
        }
        return (_a = new Resource_1.Resource(Type_1.ResourceType.Js)).js.apply(_a, args);
    };
    Include.prototype.inject = function () {
        var _a;
        var args = [];
        for (var _i = 0; _i < arguments.length; _i++) {
            args[_i] = arguments[_i];
        }
        return (_a = new Resource_1.Resource(Type_1.ResourceType.Js)).inject.apply(_a, args);
    };
    Include.prototype.css = function () {
        var _a;
        var args = [];
        for (var _i = 0; _i < arguments.length; _i++) {
            args[_i] = arguments[_i];
        }
        return (_a = new Resource_1.Resource(Type_1.ResourceType.Js)).css.apply(_a, args);
    };
    Include.prototype.load = function () {
        var _a;
        var args = [];
        for (var _i = 0; _i < arguments.length; _i++) {
            args[_i] = arguments[_i];
        }
        return (_a = new Resource_1.Resource(Type_1.ResourceType.Js)).load.apply(_a, args);
    };
    Include.prototype.ajax = function () {
        var _a;
        var args = [];
        for (var _i = 0; _i < arguments.length; _i++) {
            args[_i] = arguments[_i];
        }
        return (_a = new Resource_1.Resource(Type_1.ResourceType.Js)).ajax.apply(_a, args);
    };
    Include.prototype.embed = function () {
        var _a;
        var args = [];
        for (var _i = 0; _i < arguments.length; _i++) {
            args[_i] = arguments[_i];
        }
        return (_a = new Resource_1.Resource(Type_1.ResourceType.Js)).embed.apply(_a, args);
    };
    Include.prototype.lazy = function () {
        var _a;
        var args = [];
        for (var _i = 0; _i < arguments.length; _i++) {
            args[_i] = arguments[_i];
        }
        return (_a = new Resource_1.Resource(Type_1.ResourceType.Js)).lazy.apply(_a, args);
    };
    Include.prototype.mask = function () {
        var _a;
        var args = [];
        for (var _i = 0; _i < arguments.length; _i++) {
            args[_i] = arguments[_i];
        }
        return (_a = new Resource_1.Resource(Type_1.ResourceType.Js)).mask.apply(_a, args);
    };
    Include.prototype.include = function (type, pckg, options) {
        return new Resource_1.Resource(Type_1.ResourceType.Js).include(type, pckg, options);
    };
    return Include;
}(IncludeDeferred_1.IncludeDeferred));
exports.Include = Include;
;
// >> FUNCTIONS
function embedPlugin(source) {
    eval(source);
}
function doNothing() {
    return this;
}
function stub_freeze(include) {
    include.js =
        include.css =
            include.load =
                include.ajax =
                    include.embed =
                        include.lazy =
                            include.inject =
                                include.mask = doNothing;
}
;

    function __isObj(x) {
        return x != null && typeof x === 'object' && x.constructor === Object;
    }
    if (_src_Include === module.exports) {
        // do nothing if
    } else if (__isObj(_src_Include) && __isObj(module.exports)) {
        Object.assign(_src_Include, module.exports);
    } else {
        _src_Include = module.exports;
    }

    ;
}());

// end:source ./ModuleSimplified.js


// source ./ModuleSimplified.js
var _src_LazyModule;
(function () {
    // ensure AMD is not active for the model, so that any UMD exports as commonjs
    var define = null;
    var exports = _src_LazyModule != null ? _src_LazyModule : {};
    var module = { exports: exports };

    "use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LazyModule = void 0;
var Helper_1 = _src_Helper;
var Resource_1 = _src_Resource;
var global_1 = _src_global;
exports.LazyModule = {
    create: function (xpath, code) {
        console.log('WARN: LazyModule is obsolete');
        var arr = xpath.split('.'), obj = global, module = arr[arr.length - 1];
        while (arr.length > 1) {
            var prop = arr.shift();
            obj = obj[prop] || (obj[prop] = {});
        }
        arr = null;
        Object.defineProperty(obj, module, {
            get: function () {
                delete obj[module];
                try {
                    var r = global_1.refs.evaluate(code, global.include);
                    if (!(r == null || r instanceof Resource_1.Resource)) {
                        obj[module] = r;
                    }
                }
                catch (error) {
                    error.xpath = xpath;
                    Helper_1.Helper.reportError(error);
                }
                finally {
                    code = null;
                    xpath = null;
                    return obj[module];
                }
            }
        });
    }
};
;

    function __isObj(x) {
        return x != null && typeof x === 'object' && x.constructor === Object;
    }
    if (_src_LazyModule === module.exports) {
        // do nothing if
    } else if (__isObj(_src_LazyModule) && __isObj(module.exports)) {
        Object.assign(_src_LazyModule, module.exports);
    } else {
        _src_LazyModule = module.exports;
    }

    ;
}());

// end:source ./ModuleSimplified.js


// source ./ModuleSimplified.js
var _src_Resource;
(function () {
    // ensure AMD is not active for the model, so that any UMD exports as commonjs
    var define = null;
    var exports = _src_Resource != null ? _src_Resource : {};
    var module = { exports: exports };

    "use strict";
var __extends = (this && this.__extends) || (function () {
    var extendStatics = function (d, b) {
        extendStatics = Object.setPrototypeOf ||
            ({ __proto__: [] } instanceof Array && function (d, b) { d.__proto__ = b; }) ||
            function (d, b) { for (var p in b) if (Object.prototype.hasOwnProperty.call(b, p)) d[p] = b[p]; };
        return extendStatics(d, b);
    };
    return function (d, b) {
        if (typeof b !== "function" && b !== null)
            throw new TypeError("Class extends value " + String(b) + " is not a constructor or null");
        extendStatics(d, b);
        function __() { this.constructor = d; }
        d.prototype = b === null ? Object.create(b) : (__.prototype = b.prototype, new __());
    };
})();
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Resource = void 0;
var global_1 = _src_global;
var Include_1 = _src_Include;
var Bin_1 = _src_Bin;
var path_1 = _src_utils_path;
var PathResolver_1 = _src_PathResolver;
var ScriptStack_1 = _src_ScriptStack;
var global_2 = _src_global;
var res_1 = _src_utils_res;
var Routing_1 = _src_Routing;
var CustomLoader_1 = _src_CustomLoader;
var Helper_1 = _src_Helper;
var LazyModule_1 = _src_LazyModule;
var Type_1 = _src_models_Type;
var Config_1 = _src_Config;
var global_3 = _src_global;
var State_1 = _src_models_State;
var Resource = /** @class */ (function (_super) {
    __extends(Resource, _super);
    function Resource(type, route, namespace, xpath, parent, id, priority, opts) {
        if (type === void 0) { type = null; }
        if (route === void 0) { route = null; }
        if (namespace === void 0) { namespace = null; }
        if (xpath === void 0) { xpath = null; }
        if (parent === void 0) { parent = null; }
        if (id === void 0) { id = null; }
        if (priority === void 0) { priority = null; }
        if (opts === void 0) { opts = null; }
        var _this = _super.call(this) || this;
        var url = route === null || route === void 0 ? void 0 : route.path;
        if (url != null) {
            url = (0, path_1.path_normalize)(url);
            var data = PathResolver_1.PathResolver.resolveBasicWithData(url, type, parent);
            url = data.path;
            if (data.module === 'import') {
                _this.loaderType = 'import';
            }
        }
        if (id == null && url) {
            id = url;
        }
        var resource = Bin_1.Bin.get(type, id);
        var isOfOtherType = false;
        if (resource) {
            if (type === 'js' && resource.state < 4) {
                ScriptStack_1.ScriptStack.moveToParent(resource, parent);
            }
            isOfOtherType = type != null && resource.type === 'load' && type !== 'load';
            if (isOfOtherType === false) {
                return resource;
            }
        }
        _this.id = id;
        _this.url = url;
        _this.type = type;
        _this.xpath = xpath;
        _this.route = route;
        _this.parent = parent;
        _this.priority = priority;
        _this.namespace = namespace;
        _this.base = parent && parent.base;
        _this.childLoaded = _this.childLoaded.bind(_this);
        _this.response = {};
        _this.exports = {};
        _this.options = opts;
        if (type == null) {
            _this.state = 3;
            return _this;
        }
        if (type === 'embed') {
            _this.loaderType = 'embed';
        }
        if (url === null || url === void 0 ? void 0 : url.endsWith('.mjs')) {
            _this.loaderType = 'import';
        }
        if (url == null) {
            _this.state = 3;
            _this.url = (0, path_1.path_resolveCurrent)();
            _this.location = (0, path_1.path_getDir)(_this.url);
            return _this;
        }
        _this.state = 0;
        _this.location = (0, path_1.path_getDir)(url);
        Bin_1.Bin.add(type, id, _this);
        if (isOfOtherType) {
            onXHRCompleted(_this, resource.exports);
        }
        var isNpm = PathResolver_1.PathResolver.isNpm(_this.url);
        if (isNpm && global_2.isNode) {
            var before = global_1.global.include;
            global_1.global.include = _this;
            try {
                _this.exports = global_2.__require.nativeRequire(_this.url);
                if (before != null && global_1.global.include === _this) {
                    global_1.global.include = before;
                }
                _this.readystatechanged(4);
            }
            catch (error) {
                if (error.code == 'ERR_REQUIRE_ESM') {
                    _this.loaderType = 'import';
                    process(_this);
                    return _this;
                }
                throw error;
            }
            return _this;
        }
        if (isNpm === false) {
            process(_this);
            return _this;
        }
        PathResolver_1.PathResolver.resolveNpm(_this.url, _this.type, _this.parent, function (error, url, loaderType) {
            if (error) {
                _this.readystatechanged(4);
                return;
            }
            if (loaderType) {
                _this.loaderType = loaderType;
            }
            _this.url = url;
            _this.location = (0, path_1.path_getDir)(url);
            process(_this);
        });
        return _this;
    }
    Resource.prototype.resolvePath = function (path, type) {
        if (type === void 0) { type = Type_1.ResourceType.Js; }
        return PathResolver_1.PathResolver.resolveBasic(path, type, this);
    };
    Resource.prototype.toUrl = function (path, type) {
        type !== null && type !== void 0 ? type : (type = PathResolver_1.PathResolver.getType(path));
        return PathResolver_1.PathResolver.resolveBasic(path, type, this);
    };
    Resource.prototype.setBase = function (baseUrl) {
        this.base = baseUrl;
        return this;
    };
    Resource.prototype.hasPendingChildren = function () {
        var arr = this.includes;
        if (arr == null) {
            return false;
        }
        var imax = arr.length, i = -1;
        while (++i < imax) {
            if (arr[i].isCyclic) {
                continue;
            }
            if (arr[i].resource.state !== 4) {
                return true;
            }
        }
        return false;
    };
    Resource.prototype.childLoaded = function (child) {
        var includes = this.includes;
        if (includes && includes.length) {
            if (this.state < 3) {
                // resource still loading/include is in process, but one of sub resources are already done
                return;
            }
            for (var i = 0; i < includes.length; i++) {
                var data = includes[i];
                if (data.isCyclic) {
                    continue;
                }
                if (data.resource.state !== 4) {
                    return;
                }
            }
        }
        this.readystatechanged(4);
    };
    Resource.prototype.create = function (type, route, namespace, xpath, id, options) {
        if (route === void 0) { route = null; }
        if (namespace === void 0) { namespace = null; }
        if (xpath === void 0) { xpath = null; }
        if (id === void 0) { id = null; }
        if (options === void 0) { options = null; }
        this.state = this.state >= 3
            ? 3
            : 2;
        if (this.includes == null) {
            this.includes = [];
        }
        var resource = new Resource(type, route, namespace, xpath, this, id, null, options);
        var isLazy = false;
        if (this.url && Config_1.cfg.lazy) {
            outer: for (var str in Config_1.cfg.lazy) {
                var rgx = new RegExp(str);
                if (rgx.test(this.url)) {
                    var paths = Config_1.cfg.lazy[str];
                    for (var i = 0; i < paths.length; i++) {
                        var rgxPath = new RegExp(paths[i]);
                        if (rgxPath.test(resource.url)) {
                            isLazy = true;
                            break outer;
                        }
                    }
                }
            }
        }
        var data = {
            resource: resource,
            route: route,
            isCyclic: isLazy || resource.contains(this.url),
            isLazy: isLazy
        };
        this.includes.push(data);
        return data;
    };
    Resource.prototype.include = function (type, pkg, options) {
        var _this = this;
        var children = [];
        var child;
        Routing_1.Routes.each(type, pkg, function (namespace, route, xpath) {
            if (_this.route != null && _this.route.path === route.path) {
                // loading itself
                return;
            }
            child = _this.create(type, route, namespace, xpath, null, options);
            children.push(child);
        });
        var i = -1;
        var imax = children.length;
        while (++i < imax) {
            var x = children[i];
            if (x.isCyclic) {
                this.childLoaded(x.resource);
                continue;
            }
            x.resource.on(4, this.childLoaded);
        }
        return this;
    };
    Resource.prototype.require = function (mix, options) {
        if (this.exports == null) {
            this.exports = {};
        }
        this.includes = [];
        var arr = typeof mix === 'string' ? [mix] : mix;
        var pkg = (0, res_1.res_groupByType)(arr);
        for (var key in pkg) {
            this.include(key, pkg[key], options);
        }
        return this;
    };
    Resource.prototype.pause = function () {
        this.state = 2.5;
        var that = this;
        return function (exports) {
            if (arguments.length === 1) {
                that.exports = exports;
            }
            that.readystatechanged(3);
        };
    };
    Resource.prototype.contains = function (url, stack, refCache) {
        if (stack === void 0) { stack = []; }
        if (refCache === void 0) { refCache = {}; }
        refCache[this.url] = this;
        var arr = this.includes;
        if (arr == null) {
            return false;
        }
        stack = __spreadArray(__spreadArray([], stack, true), [this], false);
        for (var i = 0; i < arr.length; i++) {
            if (arr[i].isLazy) {
                continue;
            }
            if (arr[i].resource.url in refCache) {
                continue;
            }
            if (arr[i].resource.url === url) {
                if (Config_1.cfg.logCyclic) {
                    var req = stack[0].url;
                    var chain = stack.slice(1).map(function (x, i) { return "".concat(i, " \u2192 ").concat(x.url); }).join('\n');
                    var isDirect = stack.length <= 1;
                    var message = "Caution: ".concat(isDirect ? 'Direct ' : '', " cyclic dependency detected. In ").concat(url, " was ").concat(req, " imported.");
                    if (isDirect === false) {
                        message += " The loop chain is: ".concat(chain);
                    }
                    console.log(message);
                }
                return true;
            }
            if (arr[i].resource.contains(url, stack, refCache)) {
                return true;
            }
        }
        return false;
    };
    Resource.prototype.getNestedOfType = function (type) {
        return resource_getChildren(this.includes, type);
    };
    Resource.prototype.js = function () {
        var pkg = [];
        for (var _i = 0; _i < arguments.length; _i++) {
            pkg[_i] = arguments[_i];
        }
        return this.include(Type_1.ResourceType.Js, PackageExtract(pkg), null);
    };
    Resource.prototype.inject = function () {
        var pkg = [];
        for (var _i = 0; _i < arguments.length; _i++) {
            pkg[_i] = arguments[_i];
        }
        return this.include(Type_1.ResourceType.Js, PackageExtract(pkg), null);
    };
    Resource.prototype.css = function () {
        var pkg = [];
        for (var _i = 0; _i < arguments.length; _i++) {
            pkg[_i] = arguments[_i];
        }
        return this.include(Type_1.ResourceType.Css, PackageExtract(pkg), null);
    };
    Resource.prototype.load = function () {
        var pkg = [];
        for (var _i = 0; _i < arguments.length; _i++) {
            pkg[_i] = arguments[_i];
        }
        return this.include(Type_1.ResourceType.Load, PackageExtract(pkg), null);
    };
    Resource.prototype.ajax = function () {
        var pkg = [];
        for (var _i = 0; _i < arguments.length; _i++) {
            pkg[_i] = arguments[_i];
        }
        return this.include(Type_1.ResourceType.Ajax, PackageExtract(pkg), null);
    };
    Resource.prototype.embed = function () {
        var pkg = [];
        for (var _i = 0; _i < arguments.length; _i++) {
            pkg[_i] = arguments[_i];
        }
        return this.include(Type_1.ResourceType.Embed, PackageExtract(pkg), null);
    };
    Resource.prototype.lazy = function () {
        var pkg = [];
        for (var _i = 0; _i < arguments.length; _i++) {
            pkg[_i] = arguments[_i];
        }
        return this.include(Type_1.ResourceType.Lazy, PackageExtract(pkg), null);
    };
    Resource.prototype.mask = function () {
        var pkg = [];
        for (var _i = 0; _i < arguments.length; _i++) {
            pkg[_i] = arguments[_i];
        }
        return this.include(Type_1.ResourceType.Mask, PackageExtract(pkg), null);
    };
    return Resource;
}(Include_1.Include));
exports.Resource = Resource;
;
function PackageExtract(pkg) {
    if (pkg.length > 1)
        return pkg;
    if (Array.isArray(pkg[0]))
        return pkg[0];
    return pkg;
}
// private
function process(resource) {
    var type = resource.type, url = resource.url, parent = resource.parent;
    if (global_3.document == null && type === 'css') {
        resource.state = 4;
        return resource;
    }
    if (CustomLoader_1.CustomLoader.exists(resource)) {
        if ('js' === type || 'embed' === type) {
            ScriptStack_1.ScriptStack.add(resource, resource.parent);
        }
        CustomLoader_1.CustomLoader.load(resource, onXHRCompleted);
        return resource;
    }
    switch (type) {
        case 'js':
        case 'embed':
            ScriptStack_1.ScriptStack.load(resource, parent);
            break;
        case 'ajax':
        case 'load':
        case 'lazy':
        case 'mask':
            Helper_1.Helper.XHR(resource, onXHRCompleted);
            break;
        case 'css':
            resource.state = 4;
            var tag = global_3.document.createElement('link');
            tag.href = url;
            tag.rel = "stylesheet";
            tag.type = "text/css";
            global_3.document.body.appendChild(tag);
            break;
    }
    return resource;
}
function onXHRCompleted(resource, response) {
    if (!response) {
        console.warn('Resource can`t be loaded', resource.url);
        //- resource.readystatechanged(4);
        //- return;
    }
    switch (resource.type) {
        case 'js':
        case 'embed':
            resource.source = response;
            resource.state = Math.max(resource.state, State_1.State.Evaluating);
            ScriptStack_1.ScriptStack.touch();
            return;
        case 'load':
        case 'ajax':
        case 'mask':
            resource.exports = response;
            break;
        case 'lazy':
            LazyModule_1.LazyModule.create(resource.xpath, response);
            break;
        case 'css':
            var tag = global_3.document.createElement('style');
            tag.type = "text/css";
            tag.innerHTML = response;
            global_3.document.getElementsByTagName('head')[0].appendChild(tag);
            break;
        // case 'mask':
        //     if (response) {
        //         let mask = global.mask;
        //         if (mask == null) {
        //             mask = global.require('maskjs');
        //         }
        //         mask
        //             .Module
        //             .registerModule(response, { path: resource.url })
        //             .done(function (module) {
        //                 resource.exports = module.exports;
        //                 resource.readystatechanged(4);
        //             })
        //             .fail(function (error) {
        //                 console.error(error);
        //                 resource.readystatechanged(4);
        //             });
        //         return;
        //     }
        //     break;
    }
    resource.readystatechanged(4);
}
function resource_getChildren(includes, type, out) {
    if (out === void 0) { out = []; }
    if (includes == null)
        return null;
    var imax = includes.length, i = -1, x;
    while (++i < imax) {
        x = includes[i].resource;
        if (type === x.type)
            out.push(x);
        if (x.includes != null)
            resource_getChildren(x.includes, type, out);
    }
    return out;
}
;

    function __isObj(x) {
        return x != null && typeof x === 'object' && x.constructor === Object;
    }
    if (_src_Resource === module.exports) {
        // do nothing if
    } else if (__isObj(_src_Resource) && __isObj(module.exports)) {
        Object.assign(_src_Resource, module.exports);
    } else {
        _src_Resource = module.exports;
    }

    ;
}());

// end:source ./ModuleSimplified.js


// source ./ModuleSimplified.js
var _src_worker_WorkerClient;
(function () {
    // ensure AMD is not active for the model, so that any UMD exports as commonjs
    var define = null;
    var exports = _src_worker_WorkerClient != null ? _src_worker_WorkerClient : {};
    var module = { exports: exports };

    "use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g;
    return g = { next: verb(0), "throw": verb(1), "return": verb(2) }, typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (_) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WorkerClientNode = exports.WorkerWrapper = void 0;
var global_1 = _src_global;
var WorkerWrapper = /** @class */ (function () {
    function WorkerWrapper(workerFilename) {
        this.worker = new WorkerClientNode(workerFilename);
    }
    WorkerWrapper.prototype.loadScript = function (filename) {
        return __awaiter(this, void 0, void 0, function () {
            var scriptExportsMeta;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.worker.call('loadScript', {
                            filename: filename
                        })];
                    case 1:
                        scriptExportsMeta = _a.sent();
                        console.log('scriptExportsMeta', scriptExportsMeta);
                        return [2 /*return*/, WorkerRpcProxyUtils.wrapExportsMeta(this, filename, scriptExportsMeta)];
                }
            });
        });
    };
    WorkerWrapper.prototype.call = function (filename, accessorPath) {
        var args = [];
        for (var _i = 2; _i < arguments.length; _i++) {
            args[_i - 2] = arguments[_i];
        }
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.worker.call('call', {
                            method: accessorPath,
                            args: args
                        })];
                    case 1: return [2 /*return*/, _a.sent()];
                }
            });
        });
    };
    return WorkerWrapper;
}());
exports.WorkerWrapper = WorkerWrapper;
var WorkerRpcProxyUtils;
(function (WorkerRpcProxyUtils) {
    function wrapExportsMeta(worker, filename, scriptExportsMeta) {
        return createObject(worker, filename, null, scriptExportsMeta);
    }
    WorkerRpcProxyUtils.wrapExportsMeta = wrapExportsMeta;
    function createMethod(worker, filename, accessorPath) {
        return function () {
            var args = [];
            for (var _i = 0; _i < arguments.length; _i++) {
                args[_i] = arguments[_i];
            }
            return __awaiter(this, void 0, void 0, function () {
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, worker.call.apply(worker, __spreadArray([filename, accessorPath], args, false))];
                        case 1: return [2 /*return*/, _a.sent()];
                    }
                });
            });
        };
    }
    function createClass(worker, filename, accessorPath) {
        throw new Error('Class RPC Not implemented yet');
    }
    function createObject(worker, filename, accessorPath, exports) {
        var obj = {};
        for (var key in exports) {
            var exp = exports[key];
            var path = accessorPath ? "".concat(accessorPath, ".").concat(key) : key;
            if (exp.type === 'function') {
                obj[key] = createMethod(worker, filename, path);
                continue;
            }
            if (exp.type === 'class') {
                obj[key] = createClass(worker, filename, key);
                continue;
            }
            if (exp.type === 'object') {
                obj[key] = createObject(worker, filename, key, exp.object);
                continue;
            }
            throw new Error("Exported type is unsupported");
        }
        return obj;
    }
})(WorkerRpcProxyUtils || (WorkerRpcProxyUtils = {}));
var WorkerClientNode = /** @class */ (function () {
    function WorkerClientNode(workerFilename) {
        var _this = this;
        this.awaiters = Object.create(null);
        var Worker = global_1.global.require('worker_threads').Worker;
        var cwd = process.cwd();
        var host = "include.node-worker-host.js";
        var isDev = /(include|includejs)$/.test(cwd);
        var path = workerFilename !== null && workerFilename !== void 0 ? workerFilename : (isDev ? "".concat(cwd, "/lib/").concat(host) : "".concat(cwd, "/node_modules/includejs/lib/").concat(host));
        this.child = new Worker(path);
        this.child.on('message', function (resp) {
            if (resp.id == null || resp.id in _this.awaiters === false) {
                return;
            }
            var awaiter = _this.awaiters[resp.id];
            delete _this.awaiters[resp.id];
            if (resp.error) {
                awaiter.promise.reject(resp.error);
                return;
            }
            awaiter.promise.resolve(resp.data);
        });
    }
    WorkerClientNode.prototype.call = function (method) {
        var _this = this;
        var args = [];
        for (var _i = 1; _i < arguments.length; _i++) {
            args[_i - 1] = arguments[_i];
        }
        console.log('CALLING', method);
        var promise = new DfrWrapped;
        var id = (Math.round(Math.random() * Math.pow(10, 10))) + '' + Date.now();
        this.awaiters[id] = {
            timestamp: Date.now(),
            promise: promise
        };
        this.child.postMessage({
            id: id,
            method: method,
            args: args
        });
        if (this.timeoutMs) {
            setTimeout(function () { return _this.checkTimeout(); }, this.timeoutMs);
        }
        return promise.promise;
    };
    WorkerClientNode.prototype.checkTimeout = function () {
        var _this = this;
        var now = Date.now();
        var keys = [];
        for (var key in this.awaiters) {
            var bin = this.awaiters[key];
            var ms = now - bin.timestamp;
            if (ms >= this.timeoutMs) {
                try {
                    bin.promise.reject(new Error('Timeouted'));
                }
                catch (error) { }
                keys.push(key);
            }
        }
        keys.forEach(function (key) { return delete _this.awaiters[key]; });
    };
    WorkerClientNode.prototype.onError = function (error) {
        var obj = Object.create(this.awaiters);
        this.awaiters = {};
        for (var key in obj) {
            var bin = obj[key];
            try {
                bin.promise.reject(error);
            }
            catch (error) { }
        }
    };
    WorkerClientNode.prototype.onStdError = function (str) {
        this.onError(new Error(str));
    };
    return WorkerClientNode;
}());
exports.WorkerClientNode = WorkerClientNode;
var DfrWrapped = /** @class */ (function () {
    function DfrWrapped() {
        var _this = this;
        this.promise = new Promise(function (resolve, reject) {
            _this.resolve = resolve;
            _this.reject = reject;
        });
    }
    return DfrWrapped;
}());
;

    function __isObj(x) {
        return x != null && typeof x === 'object' && x.constructor === Object;
    }
    if (_src_worker_WorkerClient === module.exports) {
        // do nothing if
    } else if (__isObj(_src_worker_WorkerClient) && __isObj(module.exports)) {
        Object.assign(_src_worker_WorkerClient, module.exports);
    } else {
        _src_worker_WorkerClient = module.exports;
    }

    ;
}());

// end:source ./ModuleSimplified.js


// source ./ModuleSimplified.js
var _src_worker_WorkerLoader;
(function () {
    // ensure AMD is not active for the model, so that any UMD exports as commonjs
    var define = null;
    var exports = _src_worker_WorkerLoader != null ? _src_worker_WorkerLoader : {};
    var module = { exports: exports };

    "use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g;
    return g = { next: verb(0), "throw": verb(1), "return": verb(2) }, typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (_) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WorkerLoader = void 0;
var WorkerClient_1 = _src_worker_WorkerClient;
var WorkerLoader = /** @class */ (function () {
    function WorkerLoader() {
    }
    WorkerLoader.prototype.supports = function (url) {
        return /\.worker\./i.test(url);
    };
    WorkerLoader.prototype.process = function (exports, resource, onComplete) {
        console.log('WorkerLoader.process');
    };
    WorkerLoader.prototype.load = function (resource, onComplete) {
        return __awaiter(this, void 0, void 0, function () {
            var client, exports;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        console.log('WorkerLoader.load', resource.url);
                        client = new WorkerClient_1.WorkerWrapper();
                        return [4 /*yield*/, client.loadScript(resource.url)];
                    case 1:
                        exports = _a.sent();
                        console.log('LOADED', exports);
                        onComplete(exports, resource);
                        return [2 /*return*/];
                }
            });
        });
    };
    return WorkerLoader;
}());
exports.WorkerLoader = WorkerLoader;
;
;

    function __isObj(x) {
        return x != null && typeof x === 'object' && x.constructor === Object;
    }
    if (_src_worker_WorkerLoader === module.exports) {
        // do nothing if
    } else if (__isObj(_src_worker_WorkerLoader) && __isObj(module.exports)) {
        Object.assign(_src_worker_WorkerLoader, module.exports);
    } else {
        _src_worker_WorkerLoader = module.exports;
    }

    ;
}());

// end:source ./ModuleSimplified.js


// source ./ModuleSimplified.js
var _src_modules_common;
(function () {
    // ensure AMD is not active for the model, so that any UMD exports as commonjs
    var define = null;
    var exports = _src_modules_common != null ? _src_modules_common : {};
    var module = { exports: exports };

    "use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CommonJS = void 0;
var global_1 = _src_global;
var Config_1 = _src_Config;
var Type_1 = _src_models_Type;
var State_1 = _src_models_State;
var PathResolver_1 = _src_PathResolver;
var requireGlobalCtx = typeof require === 'function' ? require : null;
var enabled = false;
var CommonJSInternal = {
    exports: null,
    require: function commonjs(path) {
        var resolveFn;
        if (arguments.length === 3) {
            var _a = Array.from(arguments), paths = _a[0], _resolveFn = _a[1], rejectFn = _a[2];
            if (typeof _resolveFn === 'function') {
                // AmdJS require
                resolveFn = _resolveFn;
                if (Array.isArray(paths)) {
                    if (paths.length > 1) {
                        console.error(paths);
                        throw new Error('RequireJS paths must be an array of length = 1');
                    }
                    path = paths[0];
                }
            }
        }
        var url = include === null || include === void 0 ? void 0 : include.resolvePath(path);
        var resource = include === null || include === void 0 ? void 0 : include.getResource(url, Type_1.ResourceType.Js);
        if (resource != null && resource.state === State_1.State.AllCompleted) {
            return resource.exports;
        }
        var requireCurrentCtx = typeof require === 'function' && require !== CommonJSInternal.require
            ? require : null;
        if (typeof requireCurrentCtx === 'function') {
            try {
                return requireCurrentCtx(path);
            }
            catch (e) { }
        }
        if (typeof requireGlobalCtx === 'function') {
            try {
                return requireGlobalCtx(path);
            }
            catch (e) { }
        }
        if (global_1.__require.nativeRequire != null) {
            try {
                return global_1.__require.nativeRequire(path);
            }
            catch (e) { }
        }
        var currentSync = Config_1.cfg.sync;
        var currentEval = Config_1.cfg.eval;
        var currentInclude = include;
        var currentModuleDescriptor = Object.getOwnPropertyDescriptor(global_1.global, 'module');
        var exports = null;
        Config_1.cfg.sync = true;
        Config_1.cfg.eval = true;
        include.instance(include.url, include).js(path + '::Module').done(function (resp) {
            exports = resp.Module;
            if (resolveFn != null) {
                resolveFn(exports);
            }
        });
        include = currentInclude;
        Object.defineProperty(global_1.global, 'module', currentModuleDescriptor);
        Config_1.cfg.sync = currentSync;
        Config_1.cfg.eval = currentEval;
        return exports;
    },
    enable: function () {
        if (enabled) {
            return;
        }
        enabled = true;
        enableExports();
        enableRequire();
    }
};
CommonJSInternal.require.toUrl = function (path) {
    var url = PathResolver_1.PathResolver.resolveBasic(path, Type_1.ResourceType.Js, include);
    return url;
};
function enableRequire() {
    global_1.global.require = CommonJSInternal.require;
}
function enableExports() {
    if (global_1.global.module != null) {
        return;
    }
    if (typeof Object.defineProperty === 'undefined') {
        console.warn('Browser do not support Object.defineProperty');
        return;
    }
    Object.defineProperty(global_1.global, 'module', {
        get: function () {
            return global_1.global.include;
        },
        configurable: true
    });
    var globalExports = null;
    Object.defineProperty(global_1.global, 'exports', {
        get: function () {
            var _a;
            var current = global_1.global.include;
            if (current == null) {
                return globalExports;
            }
            return (_a = current.exports) !== null && _a !== void 0 ? _a : (current.exports = {});
        },
        set: function (exports) {
            globalExports = exports;
            if (global_1.global.include) {
                global_1.global.include.exports = exports;
            }
        },
        configurable: true
    });
}
exports.CommonJS = CommonJSInternal;
;

    function __isObj(x) {
        return x != null && typeof x === 'object' && x.constructor === Object;
    }
    if (_src_modules_common === module.exports) {
        // do nothing if
    } else if (__isObj(_src_modules_common) && __isObj(module.exports)) {
        Object.assign(_src_modules_common, module.exports);
    } else {
        _src_modules_common = module.exports;
    }

    ;
}());

// end:source ./ModuleSimplified.js


// source ./ModuleSimplified.js
var _src_modules_amd;
(function () {
    // ensure AMD is not active for the model, so that any UMD exports as commonjs
    var define = null;
    var exports = _src_modules_amd != null ? _src_modules_amd : {};
    var module = { exports: exports };

    "use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Amd = void 0;
var Bin_1 = _src_Bin;
var common_1 = _src_modules_common;
var global_1 = _src_global;
var Resource_1 = _src_Resource;
var Type_1 = _src_models_Type;
var State_1 = _src_models_State;
var PathResolver_1 = _src_PathResolver;
exports.Amd = {
    enable: function () {
        enable();
    },
    isEnabled: function () {
        return enabled;
    }
};
var requireGlobalCtx = typeof require === 'function' ? require : null;
var enabled = false;
function enable() {
    if (enabled) {
        return;
    }
    enabled = true;
    var define = (global_1.global.define = function (a, b, c) {
        var i = arguments.length;
        var args = new Array(i);
        while (--i > -1) {
            args[i] = arguments[i];
        }
        var fn = getFn(patterns, args);
        var module = global_1.global.include;
        fn(module, a, b, c);
    });
    if (global_1.isBrowser) {
        define.amd = true;
    }
    var __includeRequire = (global_1.global.require = global_1.__require.includeRequire = function amd() {
        if (arguments.length === 1 && typeof arguments[0] === 'string') {
            var path = arguments[0];
            var url = include === null || include === void 0 ? void 0 : include.resolvePath(path);
            var resource = include === null || include === void 0 ? void 0 : include.getResource(url, Type_1.ResourceType.Js);
            if (resource != null && resource.state === State_1.State.AllCompleted) {
                return resource.exports;
            }
            var requireCurrentCtx = typeof require === 'function' && require !== __includeRequire
                ? require : null;
            if (typeof requireCurrentCtx === 'function') {
                try {
                    return requireCurrentCtx(path);
                }
                catch (e) { }
            }
            if (typeof requireGlobalCtx === 'function') {
                try {
                    return requireGlobalCtx(path);
                }
                catch (e) { }
            }
            if (global_1.__require.nativeRequire != null) {
                try {
                    return global_1.__require.nativeRequire(path);
                }
                catch (e) { }
            }
            throw new Error("Module not found: ".concat(JSON.stringify(arguments)));
        }
        return define.apply(null, arguments);
    });
    if (typeof require !== 'undefined') {
        require = __includeRequire;
    }
}
var patterns = [
    [
        [isExports],
        function (module, exports) {
            _define(module, null, null, exports);
        },
    ],
    [
        [isString, isExports],
        function (module, name, exports) {
            _define(module, name, null, exports);
        },
    ],
    [
        [isString, isArray, isExports],
        function (module, name, dependencies, exports) {
            _define(module, name, dependencies, exports);
        },
    ],
    [
        [isArray, isExports],
        function (module, dependencies, exports) {
            _define(module, null, dependencies, exports);
        },
    ],
];
function getFn(patterns, args) {
    var i = -1, imax = patterns.length;
    outer: while (++i < imax) {
        var pattern = patterns[i][0];
        if (pattern.length !== args.length) {
            continue;
        }
        var j = -1, jmax = pattern.length;
        while (++j < jmax) {
            var matcher = pattern[j];
            if (matcher(args[j]) === false) {
                continue outer;
            }
        }
        return patterns[i][1];
    }
    console.warn('Define function arguments are invalid', args);
    return emptyFn;
}
function emptyFn() { }
function _define(module, name, dependencies, exports) {
    if (name != null) {
        var path = PathResolver_1.PathResolver.resolveBasic(name, Type_1.ResourceType.Js, module);
        if (path.endsWith(module.id) === false) {
            // We have additional define registration in the module
            var aliases = [name];
            var includeGlobal = include;
            include.register({ "js": [{ "type": "js", "url": path }] });
            var resource = include.setCurrent({ url: path, aliases: aliases });
            _define(resource, null, dependencies, exports);
            resource.readystatechanged(3);
            include = includeGlobal;
            return;
        }
    }
    if (name != null) {
        Bin_1.bin.js[name] = module;
    }
    if (dependencies == null) {
        module.exports = getExports(exports) || module.exports;
        return;
    }
    var deps = getDepsInfo(dependencies, module);
    var arr = deps.array;
    var linked = deps.linked;
    if (linked.length === 0) {
        module.exports = getExports(exports, arr) || module.exports;
        return;
    }
    if (module.require == null) {
        module = new Resource_1.Resource();
    }
    module.require(deps.linked).done(function (resp) {
        readResp(arr, resp);
        module.exports = getExports(exports, arr) || module.exports;
    });
}
function getExports(mix, args) {
    if (args === void 0) { args = []; }
    if (typeof mix === 'function') {
        return mix.apply(null, args);
    }
    return mix;
}
function getDepsInfo(deps, module) {
    var array = new Array(deps.length), linked = [], imax = deps.length, i = -1;
    while (++i < imax) {
        var fn = StaticResolvers[deps[i]];
        if (fn == null) {
            linked.push(deps[i] + '::' + i);
            continue;
        }
        array[i] = fn(module);
    }
    return { array: array, linked: linked };
}
var StaticResolvers = {
    module: function (module) {
        return module;
    },
    exports: function (module) {
        return module.exports || (module.exports = {});
    },
    require: function (module) {
        return common_1.CommonJS.require;
    },
};
function isString(x) {
    return typeof x === 'string';
}
function isExports(x) {
    return true;
}
function isArray(x) {
    return x instanceof Array;
}
function enableExports() {
    if (typeof Object.defineProperty === 'undefined') {
        console.warn('Browser do not support Object.defineProperty');
        return;
    }
    Object.defineProperty(global_1.global, 'module', {
        get: function () {
            return global_1.global.include;
        },
    });
    Object.defineProperty(global_1.global, 'exports', {
        get: function () {
            var current = global_1.global.include;
            return current.exports || (current.exports = {});
        },
        set: function (exports) {
            global_1.global.include.exports = exports;
        },
    });
}
function readResp(arr, resp) {
    var digit = /^\d+$/;
    for (var key in resp) {
        var val = resp[key];
        if (val == null) {
            continue;
        }
        if (key === 'load' || key === 'ajax') {
            readResp(arr, val);
            continue;
        }
        arr[+key] = val;
    }
}
;

    function __isObj(x) {
        return x != null && typeof x === 'object' && x.constructor === Object;
    }
    if (_src_modules_amd === module.exports) {
        // do nothing if
    } else if (__isObj(_src_modules_amd) && __isObj(module.exports)) {
        Object.assign(_src_modules_amd, module.exports);
    } else {
        _src_modules_amd = module.exports;
    }

    ;
}());

// end:source ./ModuleSimplified.js


// source ./ModuleSimplified.js
var _src_CustomLoader;
(function () {
    // ensure AMD is not active for the model, so that any UMD exports as commonjs
    var define = null;
    var exports = _src_CustomLoader != null ? _src_CustomLoader : {};
    var module = { exports: exports };

    "use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CustomLoader = exports.inject = void 0;
var path_1 = _src_utils_path;
var Resource_1 = _src_Resource;
var Routing_1 = _src_Routing;
var Helper_1 = _src_Helper;
var WorkerLoader_1 = _src_worker_WorkerLoader;
var Bin_1 = _src_Bin;
var Type_1 = _src_models_Type;
var amd_1 = _src_modules_amd;
var State_1 = _src_models_State;
var cfg = null;
var workerLoader = new WorkerLoader_1.WorkerLoader();
function inject(cfg_) {
    cfg = cfg_;
}
exports.inject = inject;
;
function loader_isInstance(x) {
    if (typeof x === 'string')
        return false;
    return typeof x.ready === 'function' || typeof x.process === 'function';
}
function createLoader(url, options) {
    if (workerLoader.supports(url) && (options === null || options === void 0 ? void 0 : options.skipWorker) !== true) {
        return workerLoader;
    }
    if (amd_1.Amd.isEnabled() && url.includes('!')) {
        var _a = url.split('!'), loaderId = _a[0], path_2 = _a[1];
        var loaderResource = Bin_1.Bin.get(Type_1.ResourceType.Js, loaderId);
        var loader_1 = loaderResource.exports;
        return {
            process: function (result, resource, onLoad) {
                onLoad(result);
            },
            load: function (resource, onLoad) {
                var name = resource.url.substring(resource.url.indexOf('!') + 1);
                loader_1.load(name, include, function (result) {
                    resource.state = State_1.State.AllCompleted;
                    onLoad(resource, result);
                }, cfg);
            }
        };
    }
    var extension = (0, path_1.path_getExtension)(url);
    var loader = cfg.loader[extension];
    if (loader_isInstance(loader)) {
        return loader;
    }
    var path = loader;
    var namespace;
    if (typeof path === 'object') {
        // is route {namespace: path}
        for (var key in path) {
            namespace = key;
            path = path[key];
            break;
        }
    }
    return (cfg.loader[extension] = new Resource_1.Resource('js', Routing_1.Routes.resolve(namespace, path), namespace, null, null, null, 1));
}
function loader_completeDelegate(callback, resource) {
    return function (response) {
        callback(resource, response);
    };
}
function loader_process(source, resource, loader, callback) {
    if (loader.process == null) {
        callback(resource, source);
        return;
    }
    var delegate = loader_completeDelegate(callback, resource);
    var syncResponse = loader.process(source, resource, delegate);
    // match also null
    if (typeof syncResponse !== 'undefined') {
        callback(resource, syncResponse);
    }
}
function tryLoad(resource, loader, callback) {
    if (typeof resource.exports === 'string') {
        loader_process(resource.exports, resource, loader, callback);
        return;
    }
    function onLoad(resource, response) {
        loader_process(response, resource, loader, callback);
    }
    if (loader.load) {
        return loader.load(resource, onLoad);
    }
    Helper_1.Helper.XHR(resource, onLoad);
}
exports.CustomLoader = {
    load: function (resource, callback) {
        var loader = createLoader(resource.url, resource.options);
        if (loader.process) {
            tryLoad(resource, loader, callback);
            return;
        }
        loader.on(4, function () {
            tryLoad(resource, loader.exports, callback);
        }, null, 'push');
    },
    exists: function (resource) {
        var _a, _b;
        if (!resource.url) {
            return false;
        }
        if (workerLoader.supports(resource.url) && ((_a = resource.options) === null || _a === void 0 ? void 0 : _a.skipWorker) !== true) {
            return true;
        }
        if (resource.url.includes('!')) {
            var _c = resource.url.split('!'), loaderId = _c[0], path = _c[1];
            var loader_2 = Bin_1.Bin.get(Type_1.ResourceType.Js, loaderId);
            if (loader_2 != null) {
                return loader_2;
            }
        }
        var ext = (0, path_1.path_getExtension)(resource.url);
        var loader = cfg.loader[ext];
        if (loader == null) {
            return false;
        }
        if (((_b = loader.supports) === null || _b === void 0 ? void 0 : _b.call(loader, resource)) === false) {
            return false;
        }
        return true;
    },
    /**
     *    IHandler:
     *    { process (content) { return _handler(content); }; }
     *
     *    Url:
     *     path to IHandler
     */
    register: function (extension, handler) {
        if (typeof handler === 'string') {
            var resource = include;
            if (resource.location == null) {
                resource = {
                    location: (0, path_1.path_getDir)((0, path_1.path_resolveCurrent)())
                };
            }
            handler = (0, path_1.path_resolveUrl)(handler, resource);
        }
        cfg.loader[extension] = handler;
    }
};
;

    function __isObj(x) {
        return x != null && typeof x === 'object' && x.constructor === Object;
    }
    if (_src_CustomLoader === module.exports) {
        // do nothing if
    } else if (__isObj(_src_CustomLoader) && __isObj(module.exports)) {
        Object.assign(_src_CustomLoader, module.exports);
    } else {
        _src_CustomLoader = module.exports;
    }

    ;
}());

// end:source ./ModuleSimplified.js


// source ./ModuleSimplified.js
var _src_loader_json;
(function () {
    // ensure AMD is not active for the model, so that any UMD exports as commonjs
    var define = null;
    var exports = _src_loader_json != null ? _src_loader_json : {};
    var module = { exports: exports };

    "use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.JSONParser = void 0;
exports.JSONParser = {
    process: function (source, res) {
        try {
            return JSON.parse(source);
        }
        catch (error) {
            console.error(error, source);
            return null;
        }
    }
};
;

    function __isObj(x) {
        return x != null && typeof x === 'object' && x.constructor === Object;
    }
    if (_src_loader_json === module.exports) {
        // do nothing if
    } else if (__isObj(_src_loader_json) && __isObj(module.exports)) {
        Object.assign(_src_loader_json, module.exports);
    } else {
        _src_loader_json = module.exports;
    }

    ;
}());

// end:source ./ModuleSimplified.js


// source ./ModuleSimplified.js
var _src_loader_load;
(function () {
    // ensure AMD is not active for the model, so that any UMD exports as commonjs
    var define = null;
    var exports = _src_loader_load != null ? _src_loader_load : {};
    var module = { exports: exports };

    "use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LoadBundleParser = void 0;
var global_1 = _src_global;
exports.LoadBundleParser = {
    process: function (source, res) {
        var div = document.createElement('div');
        div.innerHTML = source;
        global_1.loadBags.push(div);
        return source;
    }
};
;

    function __isObj(x) {
        return x != null && typeof x === 'object' && x.constructor === Object;
    }
    if (_src_loader_load === module.exports) {
        // do nothing if
    } else if (__isObj(_src_loader_load) && __isObj(module.exports)) {
        Object.assign(_src_loader_load, module.exports);
    } else {
        _src_loader_load = module.exports;
    }

    ;
}());

// end:source ./ModuleSimplified.js


// source ./ModuleSimplified.js
var _src_loader_mask;
(function () {
    // ensure AMD is not active for the model, so that any UMD exports as commonjs
    var define = null;
    var exports = _src_loader_mask != null ? _src_loader_mask : {};
    var module = { exports: exports };

    "use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MaskLoader = void 0;
var global_1 = _src_global;
exports.MaskLoader = {
    supports: function (resource) {
        return resource.type === 'mask';
    },
    process: function (response, resource, onComplete) {
        var mask = global_1.global.mask;
        if (mask == null) {
            mask = global_1.global.require('maskjs');
        }
        mask
            .Module
            .registerModule(response, { path: resource.url })
            .done(function (module) {
            onComplete(module.exports);
        })
            .fail(function (error) {
            console.error(error);
            onComplete(null);
        });
    }
};
;

    function __isObj(x) {
        return x != null && typeof x === 'object' && x.constructor === Object;
    }
    if (_src_loader_mask === module.exports) {
        // do nothing if
    } else if (__isObj(_src_loader_mask) && __isObj(module.exports)) {
        Object.assign(_src_loader_mask, module.exports);
    } else {
        _src_loader_mask = module.exports;
    }

    ;
}());

// end:source ./ModuleSimplified.js


// source ./ModuleSimplified.js
var _src_Config;
(function () {
    // ensure AMD is not active for the model, so that any UMD exports as commonjs
    var define = null;
    var exports = _src_Config != null ? _src_Config : {};
    var module = { exports: exports };

    "use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cfg = exports.Config = void 0;
var global_1 = _src_global;
var CustomLoader_1 = _src_CustomLoader;
var PathResolver_1 = _src_PathResolver;
var common_1 = _src_modules_common;
var amd_1 = _src_modules_amd;
var json_1 = _src_loader_json;
var load_1 = _src_loader_load;
var mask_1 = _src_loader_mask;
var Routing_1 = _src_Routing;
/**
 *    path = root path. @default current working path, im browser window.location;
 *    eval = in node.js this conf. is forced
 *    lockedToFolder = makes current url as root path
 *        Example "/script/main.js" within this window.location "{domain}/apps/1.html"
 *        will become "{domain}/apps/script/main.js" instead of "{domain}/script/main.js"
*/
var isFileProtocol = global_1.document && global_1.document.location && global_1.document.location.protocol === 'file:';
var Config = /** @class */ (function () {
    function Config() {
        this.path = '';
        this.base = null;
        this.loader = {
            //#if (!NODE)
            'json': json_1.JSONParser,
            //#endif
            'load': load_1.LoadBundleParser,
            'mask': mask_1.MaskLoader,
        };
        this.version = null;
        this.lockedToFolder = isFileProtocol;
        this.sync = false;
        this.eval = global_1.document == null;
        this.es6Exports = false;
        /** Adds "__esModule" to exports when loaded by import to be compatible with TS commonjs/umd modules */
        this.esModuleInterop = false;
        this.server = false;
        this.logCyclic = false;
        this.workerSuffix = 'worker';
        this.autoreload = null;
        this.lazy = null;
    }
    Config.prototype.call = function (ctx, a, b) {
        if (a == null) {
            return this;
        }
        var aType = typeof a;
        var bType = typeof b;
        if (aType === 'string' && b == null) {
            return this[a];
        }
        if (aType === 'string' && b != null) {
            set(this, a, b);
            return ctx;
        }
        if (aType === 'object' && b == null) {
            for (var key in a) {
                set(this, key, a[key]);
            }
        }
        return ctx;
    };
    return Config;
}());
exports.Config = Config;
;
function set(cfg, key, value) {
    switch (key) {
        case 'loader':
            for (var x in value) {
                CustomLoader_1.CustomLoader.register(x, value[x]);
            }
            return;
        case 'modules':
            if (value === true)
                enableModules();
            return;
        case 'commonjs':
            if (value === true)
                common_1.CommonJS.enable();
            return;
        case 'amd':
            if (value === true)
                amd_1.Amd.enable();
            return;
        case 'map':
            PathResolver_1.PathResolver.configMap(value);
            return;
        case 'rewrite':
            PathResolver_1.PathResolver.configRewrites(value);
            return;
        case 'npm':
            PathResolver_1.PathResolver.configNpm(value);
            return;
        case 'extensionDefault':
        // typo: but back comp it
        case 'extentionDefault':
        case 'extensionDefault':
            PathResolver_1.PathResolver.configExt({ def: value });
            return;
        case 'extentionTypes':
        case 'extensionTypes':
            PathResolver_1.PathResolver.configExt({ types: value });
            return;
        case 'routes':
            for (var pfx in value) {
                Routing_1.Routes.register(pfx, value[pfx]);
            }
            return;
    }
    if ((key in cfg) === false) {
        console.warn('Not supported config', key);
    }
    cfg[key] = value;
}
function enableModules() {
    if (typeof Object.defineProperty === 'undefined') {
        console.warn('Browser do not support Object.defineProperty');
        return;
    }
    Object.defineProperty(global, 'module', {
        get: function () {
            return global.include;
        }
    });
    Object.defineProperty(global, 'exports', {
        get: function () {
            var current = global.include;
            return (current.exports || (current.exports = {}));
        },
        set: function (exports) {
            global.include.exports = exports;
        }
    });
}
var cfg = new Config;
exports.cfg = cfg;
(0, CustomLoader_1.inject)(cfg);
;

    function __isObj(x) {
        return x != null && typeof x === 'object' && x.constructor === Object;
    }
    if (_src_Config === module.exports) {
        // do nothing if
    } else if (__isObj(_src_Config) && __isObj(module.exports)) {
        Object.assign(_src_Config, module.exports);
    } else {
        _src_Config = module.exports;
    }

    ;
}());

// end:source ./ModuleSimplified.js


// source ./ModuleSimplified.js
var _src_utils_path;
(function () {
    // ensure AMD is not active for the model, so that any UMD exports as commonjs
    var define = null;
    var exports = _src_utils_path != null ? _src_utils_path : {};
    var module = { exports: exports };

    "use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.path_combine = exports.path_isRelative = exports.path_resolveUrl = exports.path_toLocalFile = exports.path_win32Normalize = exports.path_normalize = exports.path_resolveCurrent = exports.path_resolveBase = exports.path_getExtension = exports.path_hasExtension = exports.path_getFile = exports.path_cdUp = exports.path_getDir = void 0;
var Config_1 = _src_Config;
var global_1 = _src_global;
var reg_hasProtocol = /^[\w\-]{2,}:\/\//i;
var reg_hasExt = /\.(?<extension>[\w]{1,})($|\?|#)/;
function path_getDir(path) {
    return path.substring(0, path.lastIndexOf('/') + 1);
}
exports.path_getDir = path_getDir;
function path_cdUp(dirpath) {
    return dirpath.replace(/[^\/]+\/?$/, '');
}
exports.path_cdUp = path_cdUp;
function path_getFile(path) {
    path = path
        .replace('file://', '')
        .replace(/\\/g, '/')
        .replace(/\?[^\n]+$/, '');
    if (/^\/\w+:\/[^\/]/i.test(path)) {
        // win32 drive
        return path.substring(1);
    }
    return path;
}
exports.path_getFile = path_getFile;
function path_hasExtension(path) {
    return reg_hasExt.test(path);
}
exports.path_hasExtension = path_hasExtension;
function path_getExtension(path) {
    var _a;
    var match = reg_hasExt.exec(path);
    return (_a = match === null || match === void 0 ? void 0 : match.groups) === null || _a === void 0 ? void 0 : _a.extension;
}
exports.path_getExtension = path_getExtension;
function path_resolveBase() {
    var doc = global_1.document;
    var origin = global_1.document.location.origin;
    var path = Config_1.cfg.base || '/';
    if (!Config_1.cfg.base && Config_1.cfg.lockedToFolder) {
        path = doc.location.pathname;
        if (/\.[a-z]{1,5}$/i.test(path)) {
            path = path.replace(/[^\\/]+$/i, '');
        }
    }
    return path_combine(origin, path, '/');
}
exports.path_resolveBase = path_resolveBase;
function path_resolveCurrent() {
    if (global_1.document == null) {
        return global_1.global.module == null ? '' : path_win32Normalize(process.cwd() + '/');
    }
    var scripts = global_1.document.getElementsByTagName('script');
    var last = scripts[scripts.length - 1];
    var url = (last && last.getAttribute('src')) || '';
    if (url[0] === '/') {
        return url;
    }
    var location = window.location.pathname.replace(/\/[^\/]+\.\w+$/, '');
    if (location[location.length - 1] !== '/') {
        location += '/';
    }
    return location + url;
}
exports.path_resolveCurrent = path_resolveCurrent;
function path_normalize(path) {
    var path_ = path
        .replace(/\\/g, '/')
        // remove double slashes, but not near protocol
        .replace(/([^:\/])\/{2,}/g, '$1/');
    // use triple slashes by file protocol
    if (/^file:\/\/[^\/]/.test(path_)) {
        path_ = path_.replace('file://', 'file:///');
    }
    return path_;
}
exports.path_normalize = path_normalize;
function path_win32Normalize(path) {
    path = path_normalize(path);
    if (path.substring(0, 5) === 'file:') {
        return path;
    }
    return path_combine('file:///', path);
}
exports.path_win32Normalize = path_win32Normalize;
function path_toLocalFile(path) {
    return path;
}
exports.path_toLocalFile = path_toLocalFile;
function path_resolveUrl(url, parent) {
    url = path_normalize(url);
    if (reg_hasProtocol.test(url)) {
        return Path.collapse(url);
    }
    if (url.substring(0, 2) === './') {
        url = url.substring(2);
    }
    if (url[0] === '/' && parent != null && parent.base != null) {
        url = path_combine(parent.base, url);
        if (reg_hasProtocol.test(url)) {
            return Path.collapse(url);
        }
    }
    if (url[0] === '/' && Config_1.cfg.path && url.indexOf(Config_1.cfg.path) !== 0) {
        url = path_combine(Config_1.cfg.path, url);
        if (reg_hasProtocol.test(url)) {
            return Path.collapse(url);
        }
    }
    if (url[0] !== '/') {
        if (parent != null && parent.location != null) {
            url = path_combine(parent.location, url);
        }
        else {
            var current = path_resolveCurrent();
            var dir = path_getDir(current);
            url = path_combine(dir, url);
        }
    }
    if (url[0] !== '/' && reg_hasProtocol.test(url) === false) {
        url = '/' + url;
    }
    return Path.collapse(url);
}
exports.path_resolveUrl = path_resolveUrl;
function path_isRelative(path) {
    var c = path.charCodeAt(0);
    switch (c) {
        case 46: /* . */
            return true;
        case 47:
            // /
            return false;
    }
    return reg_hasProtocol.test(path) === false;
}
exports.path_isRelative = path_isRelative;
function path_combine() {
    var args = [];
    for (var _i = 0; _i < arguments.length; _i++) {
        args[_i] = arguments[_i];
    }
    var out = '';
    var imax = args.length;
    var i = -1;
    while (++i < imax) {
        var x = args[i];
        if (!x) {
            continue;
        }
        x = path_normalize(x);
        if (out === '') {
            out = x;
            continue;
        }
        if (out[out.length - 1] !== '/') {
            out += '/';
        }
        if (x[0] === '/') {
            x = x.substring(1);
        }
        out += x;
    }
    return out;
}
exports.path_combine = path_combine;
var Path;
(function (Path) {
    var rgx_host = /^\w+:\/\/[^\/]+\//;
    var rgx_subFolder = /\/?([^\/]+\/)\.\.\//;
    var rgx_dottedFolder = /\/\.\.\//;
    function collapse(url) {
        var host = rgx_host.exec(url);
        if (host) {
            url = url.replace(host[0], '');
        }
        var path = url;
        do {
            url = path;
            path = path.replace(rgx_subFolder, '/');
        } while (path !== url);
        //#if (BROWSER)
        if (global_1.isBrowser) {
            do {
                url = path;
                path = path.replace(rgx_dottedFolder, '/');
            } while (path !== url);
        }
        //#endif
        path = path.replace(/\/\.\//g, '/');
        if (host) {
            return host[0] + path;
        }
        return path;
    }
    Path.collapse = collapse;
})(Path || (Path = {}));
;

    function __isObj(x) {
        return x != null && typeof x === 'object' && x.constructor === Object;
    }
    if (_src_utils_path === module.exports) {
        // do nothing if
    } else if (__isObj(_src_utils_path) && __isObj(module.exports)) {
        Object.assign(_src_utils_path, module.exports);
    } else {
        _src_utils_path = module.exports;
    }

    ;
}());

// end:source ./ModuleSimplified.js


// source ./ModuleSimplified.js
var _src_Routing;
(function () {
    // ensure AMD is not active for the model, so that any UMD exports as commonjs
    var define = null;
    var exports = _src_Routing != null ? _src_Routing : {};
    var module = { exports: exports };

    "use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RoutesLib = exports.Routes = exports.RoutesCtor = void 0;
var path_1 = _src_utils_path;
var RoutesCtor = /** @class */ (function () {
    function RoutesCtor() {
        this.routes = {};
    }
    RoutesCtor.prototype.has = function (namespace) {
        return this.routes[namespace] != null;
    };
    /**
     *    @param route {String} = Example: '.reference/libjs/{0}/{1}.js'
     */
    RoutesCtor.prototype.register = function (namespace, route) {
        if (namespace.endsWith('/*')) {
            // like TS paths, '@foo/*': [ 'foo/ts/*' ]
            var ns = namespace.replace('/*', '');
            var path = typeof route === 'string' ? route : route[0];
            this.register(ns, path.replace('*', '{0}'));
            return;
        }
        if (typeof route === 'string') {
            if ((0, path_1.path_isRelative)(route)) {
                var location = (0, path_1.path_getDir)((0, path_1.path_resolveCurrent)());
                if ((0, path_1.path_isRelative)(location)) {
                    location = '/' + location;
                }
                route = location + route;
            }
            if (route[0] === '/') {
                var base = (0, path_1.path_resolveBase)();
                route = (0, path_1.path_combine)(base, route);
            }
        }
        this.routes[namespace] = route instanceof Array
            ? route
            : route.split(/[\{\}]/g);
    };
    /**
     *    @param {String} template = Example: 'scroller/scroller.min?ui=black'
     */
    RoutesCtor.prototype.resolve = function (namespace, template) {
        var questionMark = template.indexOf('?'), aliasIndex = template.indexOf('::'), alias, query = '';
        if (aliasIndex !== -1) {
            alias = template.substring(aliasIndex + 2);
            template = template.substring(0, aliasIndex);
        }
        if (questionMark !== -1) {
            query = template.substring(questionMark);
            template = template.substring(0, questionMark);
        }
        var slugs = template.split('/');
        var route = this.routes[namespace];
        if (route == null) {
            return {
                path: slugs.join('/') + query,
                params: null,
                alias: alias
            };
        }
        var path = route[0];
        for (var i = 1; i < route.length; i++) {
            if (i % 2 === 0) {
                path += route[i];
            }
            else {
                /** if template provides less "breadcrumbs" than needed -
                 * take always the last one for failed peaces */
                var index = parseFloat(route[i]);
                if (index > slugs.length - 1) {
                    index = slugs.length - 1;
                }
                path += slugs[index];
                if (i === route.length - 2) {
                    for (index++; index < slugs.length; index++) {
                        path += '/' + slugs[index];
                    }
                }
            }
        }
        return {
            path: path + query,
            params: null,
            alias: alias
        };
    };
    /**
     *    @arg includeData :
     *    1. string - URL to resource
     *    2. array - URLs to resources
     *    3. object - {route: x} - route defines the route template to resource,
     *        it must be set before in include.cfg.
     *        example:
     *            include.cfg('net','scripts/net/{name}.js')
     *            include.js({net: 'downloader'}) // -> will load scipts/net/downloader.js
     *    @arg namespace - route in case of resource url template, or namespace in case of LazyModule
     *
     *    @arg fn - callback function, which receives namespace|route, url to resource and ?id in case of not relative url
     *    @arg xpath - xpath string of a lazy object 'object.sub.and.othersub';
     */
    RoutesCtor.prototype.each = function (type, includeData, fn, namespace, xpath) {
        if (includeData == null) {
            return;
        }
        if (type === 'lazy' && xpath == null) {
            var obj = includeData;
            for (var key_1 in obj) {
                this.each(type, obj[key_1], fn, null, key_1);
            }
            return;
        }
        if (includeData instanceof Array) {
            for (var i = 0; i < includeData.length; i++) {
                this.each(type, includeData[i], fn, namespace, xpath);
            }
            return;
        }
        if (typeof includeData === 'object') {
            for (var key in includeData) {
                this.each(type, includeData[key], fn, key, xpath);
            }
            return;
        }
        if (typeof includeData === 'string') {
            var x = this.resolve(namespace, includeData);
            if (namespace) {
                namespace += '.' + includeData;
            }
            fn(namespace, x, xpath);
            return;
        }
        console.error('Include Package is invalid', arguments);
    };
    RoutesCtor.prototype.getRoutes = function () {
        return this.routes;
    };
    RoutesCtor.prototype.parseAlias = function (route) {
        var path = route.path, result = regexpAlias.exec(path);
        return result && result[1];
    };
    return RoutesCtor;
}());
exports.RoutesCtor = RoutesCtor;
exports.Routes = new RoutesCtor();
function RoutesLib() {
    return new RoutesCtor();
}
exports.RoutesLib = RoutesLib;
;
var regexpAlias = /([^\\\/]+)\.\w+$/;
;

    function __isObj(x) {
        return x != null && typeof x === 'object' && x.constructor === Object;
    }
    if (_src_Routing === module.exports) {
        // do nothing if
    } else if (__isObj(_src_Routing) && __isObj(module.exports)) {
        Object.assign(_src_Routing, module.exports);
    } else {
        _src_Routing = module.exports;
    }

    ;
}());

// end:source ./ModuleSimplified.js


// source ./ModuleSimplified.js
var _src_browser_init;
(function () {
    // ensure AMD is not active for the model, so that any UMD exports as commonjs
    var define = null;
    var exports = _src_browser_init != null ? _src_browser_init : {};
    var module = { exports: exports };

    "use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var PathResolver_1 = _src_PathResolver;
if (typeof document !== 'undefined') {
    var scriptImports = document.querySelector('script[type="importmap"]');
    if (scriptImports != null) {
        var json = JSON.parse(scriptImports.textContent);
        var map = {};
        for (var key in json.imports) {
            map[key] = {
                path: json.imports[key],
                module: 'import'
            };
        }
        PathResolver_1.PathResolver.configMap(map);
    }
}
;

    function __isObj(x) {
        return x != null && typeof x === 'object' && x.constructor === Object;
    }
    if (_src_browser_init === module.exports) {
        // do nothing if
    } else if (__isObj(_src_browser_init) && __isObj(module.exports)) {
        Object.assign(_src_browser_init, module.exports);
    } else {
        _src_browser_init = module.exports;
    }

    ;
}());

// end:source ./ModuleSimplified.js

"use strict";
_src_global;
var Routing_1 = _src_Routing;
var Resource_1 = _src_Resource;
var ScriptStack_1 = _src_ScriptStack;
var PathResolver_1 = _src_PathResolver;
var CustomLoader_1 = _src_CustomLoader;
var Include_1 = _src_Include;
var Config_1 = _src_Config;
//#if (BROWSER)
_src_browser_init;
//#endif
var IncludeLib = {
    Routes: Routing_1.RoutesLib,
    Resource: Resource_1.Resource,
    ScriptStack: ScriptStack_1.ScriptStack,
    PathResolver: PathResolver_1.PathResolver,
    Config: Config_1.Config,
    registerLoader: CustomLoader_1.CustomLoader.register,
    instance: Include_1.Include.instance
};
module.exports = {
    include: new Include_1.Include,
    includeLib: IncludeLib
};


}));

// end:source ./umd/umd.js


/*!
 * MaskJS v0.73.3
 * Part of the Atma.js Project
 * http://atmajs.com/
 *
 * MIT license
 * http://opensource.org/licenses/MIT
 *
 * (c) 2012, 2026 Atma.js and other contributors
 */
!function(t,n){"use strict";var e="dom"==("undefined"==typeof window||null==window.navigator?"node":"dom")?window:global,r="undefined"!=typeof exports&&(null==t||t===exports||t===e),i=(t=r?exports:t)||e,o=e.document;function l(){var t=n(e,i,o);return r&&(module.exports=t),t}if("function"==typeof define&&define.amd)return define(l);l()}(this,function(t,r,Wt){"use strict";var mn,g,gn,f,mn,g,gn,f,Bt,tt,Ut,S,mn,g,gn,f,H,p,It,h,d,v,Ht,Vt,Gt,m,mn,g,gn,f,mn,g,gn,f,yn,bn,xn,wn,Ft,_n,kn,Nn,Cn,En,On,Cn,An,Sn,Tn,jn,In,Mn,$n,Cn,Sn,Rn,Tn,Fn,Pn,Dn,Ln,jn,In,Mn,$n,Bn,Bt,tt,Ut,S,Pt,Un,Hn,Vn,Gn,Wn,zn,qn,Kn,Xn,Yn,Qn,Jn,Zn,te,ne,ee,re,ie,zt,oe,le,se,ue,mn,g,gn,f,mn,g,gn,f,mn,g,gn,f,y,V,Bt,tt,Ut,S,T,nt,et,rt,zt,oe,le,se,ue,bn,bn,Bt,tt,Ut,S,zt,oe,le,se,ue,zt,oe,le,se,ue,Bt,tt,Ut,S,zt,oe,le,se,ue,Bt,tt,Ut,S,Bt,tt,Ut,S,I,I,N,w,_,k,C,E,O,A,E,O,A,y,V,ae,mn,g,gn,f,N,zt,oe,le,se,ue,mn,g,gn,f,mn,g,gn,f,ae,yn,mn,g,gn,f,zt,oe,le,se,ue,T,nt,et,rt,Bt,tt,Ut,S,Bt,tt,Ut,S,Sn,Tn,jn,In,Mn,$n,ie,zt,oe,le,se,ue,mn,g,gn,f,H,p,It,h,d,v,Ht,Vt,Gt,m,T,nt,et,rt,Ft,Bt,tt,Ut,S,xn,wn,Sn,Rn,Tn,Fn,Pn,Dn,Ln,ie,Bt,tt,Ut,S,T,nt,et,rt,mn,g,gn,f,T,nt,et,rt,mn,g,gn,f,T,nt,et,rt,mn,g,gn,f,mn,g,gn,f,qt,ce,fe,s,c,b,Kt,pe,Xt,Yt,Qt,Jt,Zt,x,he,de,ve,j,me,tn,nn,en,M,R,rn,ge,F,P,ye,D,on,l,e,ln,L,be,n,xe,i,B,U,sn,un,we,Mt,_e,ke,Ne,Ce,Nt,Ee,Oe,Ae,an,G,Ot,Z,W,$t,Ct,At,z,Se,q,K,Te,je,H,p,It,d,h,Ht,Vt,v,Gt,X,it,Ie,Me,$e,Re,cn,Fe,Pe,De,Le,fn,pn,Be,hn,Ue,Y,Rt,Q,He,Dt,Ve,dn,Ge,St,vn,Tt,jt,We,Et,ze,qe,o,Lt,Ke,J,ot,Xe,J,u,Ye,a,lt,Qe,st,ut,Sn,Tn,at,ct,ft=(qt=Array.prototype.slice,ce=Array.prototype.splice,fe=Array.prototype.indexOf,s=Object.hasOwnProperty,c=Object.getOwnPropertyDescriptor,b=Object.defineProperty,Kt=void 0!==t?t:window,pe="undefined"!=typeof window&&null!=window.document?window.document:null,Xt=function(t){return"function"==typeof t},Yt=function(t){return null!=t&&"object"==typeof t},Jt=Qt=function(t){return null!=t&&"object"==typeof t&&"number"==typeof t.length&&"function"==typeof t.slice},Zt=function(t){return"string"==typeof t},x=function(t){return null!=t&&"object"==typeof t&&(t.constructor===Object||null==t.constructor)},he=function(t){return null!=t&&"object"==typeof t&&(null!=t.getFullYear&&!1===isNaN(t))},de=function(t){return null!=t&&"object"==typeof t&&"function"==typeof t.then},ve=function(t){return null!=t&&"object"==typeof t&&"function"==typeof t.subscribe},j="undefined"!=typeof window&&null!=window.navigator,me=!j,!function(){function c(){this._isAsync=!0,this._done=null,this._fail=null,this._always=null,this._resolved=null,this._rejected=null}function u(e,r,i){return function(){if(null!=i){var t=i.apply(this,arguments);if(null!=t&&t!==e)return null!=(n=t)&&"object"==typeof n&&Xt(n.then)?void t.then(u(e,"resolve"),u(e,"reject")):void e[r](t)}var n;e[r].apply(e,arguments)}}function n(t,n,e,r){return null==r||(null!=n?g(r,t,n):e.push(r)),t}function o(t){t._done=null,t._fail=null,t._always=null}function l(t,n,e){if(null!=t){for(var r,i=t.length,o=-1;++o<i;)(r=t[o])&&g(r,n,e);t.length=0}}mn=function(r,i){return function(){for(var t=arguments.length,n=new Array(t),e=0;e<t;e++)n[e]=arguments[e];return g(r,i,n)}},g=function(t,n,e){var r=e.length;return 0===r?t.call(n):1===r?t.call(n,e[0]):2===r?t.call(n,e[0],e[1]):3===r?t.call(n,e[0],e[1],e[2]):4===r?t.call(n,e[0],e[1],e[2],e[3]):t.apply(n,e)},gn=function(){return!1},f=function(i,o){var l=i.length;return function(){var t,n=arguments.length,e=-1;t:for(;++e<l;)if((t=i[e]).pattern.length===n){for(var r=-1;++r<n;)if(!1===(0,t.pattern[r])(arguments[r]))continue t;return t.handler.apply(o,arguments)}return console.error("InvalidArgumentException for a function",i,arguments),null}},Object.defineProperty(c.prototype,Symbol.toStringTag,{get:function(){return"Promise"},enumerable:!1,configurable:!0}),c.prototype.defer=function(){return this._rejected=null,this._resolved=null,this},c.prototype.isResolved=function(){return null!=this._resolved},c.prototype.isRejected=function(){return null!=this._rejected},c.prototype.isBusy=function(){return null==this._resolved&&null==this._rejected},c.prototype.resolve=function(t){for(var n=[],e=1;e<arguments.length;e++)n[e-1]=arguments[e];var r=this._done,i=this._always;return this._resolved=arguments,o(this),l(r,this,arguments),l(i,this,[this]),this},c.prototype.reject=function(t){for(var n=[],e=1;e<arguments.length;e++)n[e-1]=arguments[e];var r=this._fail,i=this._always;return this._rejected=arguments,o(this),l(r,this,arguments),l(i,this,[this]),this},c.prototype.then=function(t,n){var e=new c;return this.done(u(e,"resolve",t)).fail(u(e,"reject",n)),e},c.prototype.done=function(t){return null!=this._rejected?this:n(this,this._resolved,this._done||(this._done=[]),t)},c.prototype.fail=function(t){return null!=this._resolved?this:n(this,this._rejected,this._fail||(this._fail=[]),t)},c.prototype.always=function(t){return n(this,this._rejected||this._resolved,this._always||(this._always=[]),t)},c.prototype.pipe=function(t){var n,e,r;if("function"==typeof t)return n=new c,e=t,r=1<arguments.length?arguments[1]:null,this.done(u(n,"resolve",e)).fail(u(n,"reject",r)),n;n=t;for(var i=arguments.length,o=1===i,l=1===i,s=0;++s<i;)switch(arguments[s]){case"done":o=!0;break;case"fail":l=!0;break;default:console.error("Unsupported pipe channel",arguments[s])}return o&&this.done(u(n,"resolve")),l&&this.fail(u(n,"reject")),this},c.prototype.pipeCallback=function(){var n=this;return function(t){null!=t?n.reject(t):(t=qt.call(arguments,1),g(n.resolve,n,t))}},c.prototype.resolveDelegate=function(){return mn(this.resolve,this)},c.prototype.rejectDelegate=function(){return mn(this.reject,this)},c.prototype.catch=function(t){return this.fail(t)},c.prototype.finally=function(t){return this.always(t)},c.resolve=function(t,n,e){var r=new c;return r.resolve.apply(r,qt.call(arguments))},c.reject=function(t){return(new c).reject(t)},c.run=function(t,n){var e=new c;return t.call(n=null==n?e:n,mn(e.resolve,n),mn(e.reject,e),e),e},c.all=function(t){var e=new c,r=new Array(t.length),i=t.length,o=null;if(0===i)return e.resolve(r);function n(t){var n;null==o&&(n=qt.call(arguments,1),r.splice.apply(r,[t,0].concat(n)),0==--i&&e.resolve(r))}function l(t){e.reject(o=t)}for(var s=t.length,u=-1;++u<s;){var a=t[u];null==a||null==a.then?n(u):a.then(n.bind(null,u),l)}return e},tn=c}(),!function(){var o=Object.getOwnPropertyDescriptor,l=Object.defineProperty,t=null==o?function(t,n,e){return t[e]=n[e]}:function(t,n,e){var r=o(n,e);null==r?t[e]=n[e]:void 0!==r.value?t[e]=r.value:l(t,e,r)},n=(nn=function(t,n){if(null==t)return null;if(-1===n.indexOf("."))return t[n];for(var e=t,r=n.split("."),i=r.length,o=-1;null!=e&&++o<i;)var l=r[o],e=e[l=63===l.charCodeAt(l.length-1)?l.slice(0,-1):l];return e},en=function(t,n,e){if(-1===n.indexOf("."))t[n]=e;else{for(var r=t,i=n.split("."),o=i.length-1,l=-1;++l<o;)var s,u=r[s=63===(s=i[l]).charCodeAt(s.length-1)?s.slice(0,-1):s],r=u=null==u?r[s]={}:u;r[i[l]]=e}},M=function(t,n){return void 0!==nn(t,n)},R=function(t,n,e){for(var r,i=t,o=n.split("."),l=o.length-1,s=-1;++s<l;)null==i[r=o[s]]&&(i[r]={}),i=i[r];if(r=o[l],b)return void 0===e.writable&&(e.writable=!0),void 0===e.configurable&&(e.configurable=!0),void 0===e.enumerable&&(e.enumerable=!0),void b(i,r,e);i[r]=void 0===e.value?e.value:e.get&&e.get()},rn=function(t,n){if(null==n)return t||{};if(null==t)return on(n);for(var e in n)t[e]=n[e];return t},ge=function(t,n){if(null==n)return t||{};if(null==t)return on(n);for(var e in n)(null==t[e]||"toString"===e&&t[e]===Object.prototype.toString)&&(t[e]=n[e]);return t},function(i){return null==c?i?rn:ge:function(t,n){if(null==n)return t||{};if(null==t)return on(n);var e,r;for(e in n)null==(r=c(n,e))||!0!==i&&null!=c(t,e)||(r.hasOwnProperty("value")?t[e]=r.value:b(t,e,r));return t}}),e=n(!0),s,r;function i(t,n){for(var e in n)null==t[e]&&(t[e]=n[e]);return t}function u(t,n){var e;if(void 0===n&&(n={removePrivate:!1,skipProperties:null,removeEmptyArrays:!1,removeFalsy:!1}),null!=t&&"object"==typeof t)if(Jt(t)){for(var r,i=t,o=0,l=-1;o<i.length;o++)null!=(r=i[o])&&(l=o),u(r,n);l+1<i.length&&i.splice(l+1)}else if(Yt(t))for(var s in t)null!=n.skipProperties&&s in n.skipProperties?delete t[s]:null!=n.ignoreProperties&&s in n.ignoreProperties||(!0===n.removePrivate&&"_"===s[0]?delete t[s]:(r=t[s],null!=(e=n.shouldRemove)&&e.call(n,s,r)?delete t[s]:a(r,n)?null!=n.strictProperties&&s in n.strictProperties&&null!=r||delete t[s]:(!1!==n.deep&&u(r,n),n.removeEmptyArrays&&Jt(r)&&0===r.length&&delete t[s])))}function a(t,n){return null==t||(n.removeFalsy&&(""===t||!1===t)||!(!n.removeEmptyArrays||!Jt(t)||0!==t.length))}F=n(!1),P=function(t,n,e,r,i,o,l){for(var s=arguments.length,u=1;u<s;u++)t=rn(t,arguments[u]);return t},ye=function(t){function n(){}n.prototype=t,new n},D=Object.create||function(t){function n(){}return n.prototype=t,new n},on=D,!function(){null==o?(s=rn,r=i):(s=function(t,n){return e(t,n,!1)},r=function(t,n){return e(t,n,!0)});function e(t,n,e){if(null==t)return{};if(null==n)return n;var r,i;for(i in n)!0===e&&null!=t[i]||(null==(r=o(n,i))?s(t,n.__proto__):void 0!==r.value?t[i]=r.value:l(t,i,r));return t}}()}(),!function(){var u,n;l=function(t,n,e,r,i){for(var o=arguments.length,l=0;++l<o;){var s=arguments[l];Yt(s)&&s.toJSON&&(s=s.toJSON()),t=t.replace(u(l-1),String(s))}return t},e=function(t){for(var n=/^[\t ]*\S/gm,e=n.exec(t),r=-1;null!=e;){var i=e[0].length;(-1===r||i<r)&&(r=i),e=n.exec(t)}if(--r<1)return t;var o=new RegExp("^[\\t ]{1,"+r+"}","gm");return t.replace(o,"").replace(/^[\t ]*\r?\n/,"").replace(/\r?\n[\t ]*$/,"")},u=function(t){return n[t]||(n[t]=new RegExp("\\{"+t+"\\}","g"))},n={}}(),!function(){ln=t(ge);t(F);function t(m){return function(t,n,e,r,i,o,l,s){for(var u,a,c,f,p,h=qt.call(arguments),d=h.pop(),v=((d=null==d?{}:d).hasOwnProperty("constructor")?void 0===(f=d.constructor).prototype&&(u=f,f=function(){for(var t=arguments.length,n=-1,e=new Array(t);++n<t;)e[n]=arguments[n];return u.apply(this,e)}):f=function(){},h.length);-1<--v;)"function"==typeof(c=h[v])&&(a=g(c,a),c=c.prototype),m(d,c);return f=g(a,f),((p=d).constructor=f).prototype=p,f}}function g(e,r){return null==e?r:null==r?e:function(){var t=qt.call(arguments),n=e.apply(this,t);return void 0!==n?n:r.apply(this,t)}}}(),L=function(t,n,e){i=e,o=(e=n).hasOwnProperty("constructor")?e.constructor:null;var i,o,e=function(){for(var t,n,e=[],r=0;r<arguments.length;r++)e[r]=arguments[r];R(this,"stack",{value:(t=i||3,null==(n=(new Error).stack)?null:n.split("\n").slice(t).join("\n"))}),R(this,"message",{value:l.apply(this,arguments)}),null!=o&&o.apply(this,arguments)};return e.prototype=new Error,n.constructor=Error,n.name=t,rn(e.prototype,n),e},be=function(t,n,e){var t=function(t,n){var e=t.substring(0,n).split("\n"),r=e.length,n=n+1-e.slice(0,r-1).join("\n").length;1<r&&--n;return[t.split("\n"),r,n]}(t,n),n=t[0],r=t[1],t=t[2],i="";return null!=e&&(i+=l(" at {0}:{1}:{2}\n",e,r,t)),i+function(t,n,e){var r=n-3,i=r+3+2,o="";r<0&&(r=0);i>t.length&&(i=t.length);for(var l,s=String(i).length;r<i;r++)o&&(o+="\n"),l=function(t,n){var e=String(t);for(;e.length<n;)e+=" ";return e}(r+1,s),o+=l+"|"+t[r],r+1===n&&(o=(o+="\n"+function(t,n){var e="";for(;-1<--n;)e+=t;return e}(" ",s+1))+t[r].substring(0,e-1).replace(/[^\s]/g," ")+"^");return o}(n,r,t)},!function(){var i=this&&this.__spreadArray||function(t,n,e){if(e||2===arguments.length)for(var r,i=0,o=n.length;i<o;i++)!r&&i in n||((r=r||Array.prototype.slice.call(n,0,i))[i]=n[i]);return t.concat(r||Array.prototype.slice.call(n))};function t(){this._listeners={}}t.prototype.on=function(t,n){return null!=n&&(this._listeners[t]||(this._listeners[t]=[])).push(n),this},t.prototype.once=function(t,n){return null!=n&&(n._once=!0,(this._listeners[t]||(this._listeners[t]=[])).push(n)),this},t.prototype.pipe=function(e){var r=this;return function(){for(var t=[],n=0;n<arguments.length;n++)t[n]=arguments[n];r.emit.apply(r,i([e],t,!1))}},t.prototype.emit=function(t){for(var n=[],e=1;e<arguments.length;e++)n[e-1]=arguments[e];var r=this._listeners[t];if(null==r)return this;for(var i=0;i<r.length;i++){var o=r[i];g(o,this,n),o!==r[i]?i--:!0===o._once&&(r.splice(i,1),i--)}return this},t.prototype.trigger=function(t){for(var n=[],e=1;e<arguments.length;e++)n[e-1]=arguments[e];return this.emit.apply(this,i([t],n,!1))},t.prototype.off=function(t,n){var e=this._listeners[t];if(null==e)return this;if(1===arguments.length)return e.length=0,this;for(var r=e.length,i=-1;++i<r;)e[i]===n&&(e.splice(i,1),i--,r--);return this},n=t}(),!function(){Bt=function(t,n){n=t.indexOf(n);return-1!==n&&(t.splice(n,1),!0)},tt=function(t,n,e){t.forEach(n,e)},Ut=function(t,n){return-1!==t.indexOf(n)},S=function(t,n){if(null!=n&&null!=t&&t!==n)for(var e=t.length,r=n.length,i=-1;++i<r;)t[e+i]=n[i]},xe=function(t,n){(a[t]||(a[t]=[])).push(n)},i=function(t,n){null==n?a[t]=[]:Bt(a[t],n)},B=function(t,n,e,r,i,o){var l=a[t];if(null==l)return!1;for(var s=l.length,u=-1;++u<s;)l[u](n,e,r,i,o);return 0!==u};var a={compoCreated:null,error:null}}(),!function(){var t="undefined"==typeof console,n=Function.prototype.bind,t=(U=t?gn:n.call(console.warn,console),sn=t?gn:n.call(console.warn,console,"MaskJS [Warn] :"),un=t?gn:n.call(console.error,console,"MaskJS [Error] :"),L("MaskError",{},4)),n=L("MaskWarn",{},4);we=o(t,"error");i(t,"error"),Mt=l(t,"error"),_e=s(Mt),ke=o(n,"warn"),i(n,"warn"),s(Ne=l(n,"warn"));Ce=r(t),Nt=r(n),Ee=function(t){return{type:1,tagName:"div",attr:{class:"-mask-compo-errored",style:"background:red; color:white;"},nodes:[{type:2,content:t}]}},Oe=function(t){for(var n=[t],e=t.parent;null!=e;)n.unshift(e),e=e.parent;var r="",i=n[0];return i!==t&&Zt(i.source)&&-1<t.sourceIndex&&(r+=be(i.source,t.sourceIndex,i.filename)+"\n"),r+="  at "+n.map(function(t){return t.tagName||t.compoName}).join(" > ")},Ae=function(t,n){void 0===e[t]&&(e[t]=1,sn("[deprecated]",n))};var e={};function r(l){return function(t,n,e,r,i,o){var t=new l(t),r=function(t){if(null==t)return"";"number"==typeof t&&(t=String.fromCharCode(t));return" Invalid token: `"+t+"`"}(r),r=(r&&(t.message+=r),r={10:"tag",3:"tag",4:"attribute key",12:"attribute value",6:"literal",var:"VarStatement",expr:"Expression"},null==(i=i)||null==r[i]?"":" in `"+r[i]+"`"),i=(r&&(t.message+=r),be(n,e,o));i&&(t.message+="\n"+i),u(t,"error")}}function i(o,l){return function(t,n,e,r){var i=new o(a);i.message="\n"+be(n,e,r),u(i,l)}}function o(i,o){return function(t,n,e){var r=qt.call(arguments).join(" ");u(new i(r),o)}}function l(e,r){return function(t,n){t=t instanceof Error?t:new e(a(t));null!=n&&(t.message+="\n"+Oe(n)),u(t,r)}}function s(i){return function(t,n){for(var e=n.node,r=n.parent;null!=r&&null==e;)e=r.node,r=r.parent;i(t,e)}}function u(t,n){var e;B(n,t)||(n="error"===n?un:sn,e=t.stack||"",n(t.message+"\n"+e))}function a(t){return null==t?"Uknown error":"object"!=typeof t?t:t.toString!==Object.prototype.toString?String(t):JSON.stringify(t)}}(),!function(){var t,n,e,r,i,o,l;t=ln({constructor:function(t,n){this.content=t,this.parent=n},type:2,content:null,parent:null,sourceIndex:-1}),n=ln({constructor:function(t,n){this.content=t,this.parent=n},type:17,content:null,parent:null,sourceIndex:-1}),e=ln({type:3,nodes:null,appendChild:i=function(t){var n,e=(t.parent=this).nodes;null==e?this.nodes=[t]:(0!==(n=e.length)&&null!=(n=e[n-1])&&(n.nextSibling=t),e.push(t))},source:"",filename:"",syntax:"mask",parent:null}),r=ln(e,{syntax:"html"}),i=ln({constructor:function(t,n){this.type=1,this.tagName=t,this.parent=n,this.attr={}},__single:null,appendChild:i,attr:null,props:null,expression:null,nodes:null,parent:null,sourceIndex:-1,stringify:null,tagName:null,type:1,decorators:null,nextSibling:null}),o=ln({constructor:function(t,n){this.expression=t,this.parent=n},__single:!0,expression:null,parent:null,sourceIndex:-1,type:16,stringify:function(t){t.newline(),t.write("["+this.expression+"]")}}),(l=function(t,n,e){this.tagName=t,this.parent=n,this.controller=e,this.attr={}}).prototype={constructor:l,type:4,parent:null,attr:null,controller:null,nodes:null,components:null,model:null,modelRef:null},an={NODE:1,TEXTNODE:2,FRAGMENT:3,COMPONENT:4,CONTROLLER:9,SET:10,STATEMENT:15,DECORATOR:16,COMMENT:17,Node:i,TextNode:t,Fragment:e,HtmlFragment:r,Component:l,DecoratorNode:o,CommentNode:n}}(),!function(){var i,t,o,l,r,e,s,u;function a(t,n,e,r,i,o,l,s){return"node"===l?(this.nodeRenderStart(t,n,e,r,i,l,s),this.node(t,n,e,r,i,l,s)):(this.attrRenderStart(t,n,e,r,i,o,l,s),this.attr(t,n,e,r,i,o,l,s))}function n(t){return Yt(t)||Xt(t)}function c(t){function n(t,n){this.ID=null,this.node=t,this.tagName=t.tagName,this.attr=on(t.attr),this.expression=t.expression,this.nodes=t.nodes,this.nextSibling=t.nextSibling,this.parent=n,this.components=null}return Yt(t)&&(t.__Ctor=(n.prototype=t,n)),t}t={a:null,abbr:null,article:null,aside:null,audio:null,b:null,big:null,blockquote:null,br:null,button:null,canvas:null,datalist:null,details:null,div:null,em:null,fieldset:null,footer:null,form:null,h1:null,h2:null,h3:null,h4:null,h5:null,h6:null,header:null,i:null,img:null,input:null,label:null,legend:null,li:null,menu:null,nav:null,ol:null,option:null,p:null,pre:null,section:null,select:null,small:null,span:null,strong:null,svg:null,table:null,tbody:null,td:null,textarea:null,tfoot:null,th:null,thead:null,tr:null,tt:null,ul:null,video:null},Ot=on(null),z=on(null),Z=on(null),W=rn(on(null),{class:null,id:null,style:null,name:null,type:null,value:null,required:null,disabled:null}),$t=rn(on(null),t),i=rn(on(null),t),Ct=rn(on(null),t),At=rn(on(null),t),on(null),G=function(){for(var t=o.length;-1<--t;){n=e=void 0;var n,e=o[t];for(n in e)l[n]=null}for(t=o.length;-1<--t;){r=i=void 0;var r,i=o[t];for(r in l)void 0===i[r]&&(i[r]=null);ye(o[t])}ye(W)},o=[Z,$t,Ct,At],l={},r=function(t,n,e){Xt(n)&&(e=n),W[t]=e},Se=function(t,n,e){r(t,n,e)},q=function(t){return null!=t?W[t]:W},Te={},je=function(t,n){e(t,n)},e=function(t,n){Xt(n)?Ot[t]=n:(Ot[t]=function(t){if("parsed"===t.arguments)return function(s){return function(t,n,e,r,i,o,l){t=Fe(t,n,e,i,l);return s.apply(null,t)}}(t.process);var n=mn(t.process||a,t);return n.util=t,n}(n),"parsed"===n.arguments&&(Te[t]=n.process))},K=function(t){return null!=t?Ot[t]:Ot},yn={parseMaskContent:function(t,n){throw new Error("Not set")}},H=function(t,n){if(0===arguments.length)return Ae("getHandler.all","Use `mask.getHandlers` to get all components (also scoped)"),p();var e=$t[t];if(null==e)return null;if(e!==u)return e;for(var r=Xt(n)?n.prototype:n;null!=r;){if(Xt(r.getHandler)&&null!=(e=r.getHandler(t)))return e;r=r.parent}return i[t]},p=function(t){if(null==t)return $t;for(var n,e,r={},i=t;null!=i;)(n=null)!=(n=Xt(i.getHandlers)?i.getHandlers():i.__handlers__)&&(r=ge(r,n)),i=i.parent;for(e in $t)null!=(n=$t[e])&&n!==u&&null==r[e]&&(r[e]=n);return r},It=function(t,n){s(t,n)},s=function(t,n){"string"!=typeof t&&3===arguments.length?d.apply(this,arguments):(n=c(n),($t[t]===u?i:$t)[t]=n,ye($t))},h=function(t,r,n){return yn.parseMaskContent(t,n).then(function(t){var n,e=t.__handlers__;for(n in e)n in t?It(n,e[n]):d(r,n,e[n])})},d=function(t,n,e){var r;null==t?It(n,e):(Ht(n),(r=null==(r=(t=Xt(t)?t.prototype:t).__handlers__)?t.__handlers__={}:r)[n]=c(e),null==t.getHandler&&(t.getHandler=Vt))},v=f([{pattern:[Zt],handler:function(t){return h(t)}},{pattern:[Zt,Zt],handler:function(t,n){t=H(t);return h(n,t)}},{pattern:[n,Zt],handler:function(t,n){return h(n,t)}},{pattern:[Zt,n],handler:function(t,n){return It(t,n)}},{pattern:[n,Zt,n],handler:function(t,n,e){d(t,n,e)}},{pattern:[Zt,Zt,n],handler:function(t,n,e){t=H(t);return d(t,n,e)}}]),Ht=function(t){var n=$t[t];n!==u&&(null!=n&&(i[t]=n),$t[t]=u,ye($t))},Gt={async:!(Vt=function(t){var n=this.__handlers__;return null==n?null:n[t]}),attr:null,await:null,compoName:null,components:null,expression:null,ID:null,meta:null,node:null,model:null,nodes:null,parent:null,render:null,renderEnd:null,renderStart:null,tagName:null,type:null},m=u=function(t,n,e,r,i){var o=H(t.tagName,i);return null!=o?!1===Xt(o)?on(o):new o(t,n,e,r,i):(Mt("Component not found: "+t.tagName,t),null)},X=function(t,n){Z[t]=Xt(n)?{render:n}:n},it=function(t){return null!=t?Z[t]:Z}}(),!function(){var m,g,Y,Q,J,Z,y,b,tt,nt,et,rt,it,ot,lt,st,ut,x,w,at,_,ct,k,N,ft,C,E,O,A,S,T,j,I,pt,ht,dt,vt,mt,gt,yt,bt,xt,wt,_t,kt,Nt,Ct,Et,Ot,M,At,St,$,R,F,P,D,L,B,U,c,o,f,Tt,jt,It,H,V,l,G,W,z,t;function n(t,n){this.parent=t,this.node=n,this.body=[],this.join=null,this.type=$,this.source=null,this.async=!1,this.observe=!1}function e(t){this.parent=t,this.type=R,this.join=null,this.body=null,this.async=!1,this.observe=!1,this.preResultIndex=-1}function r(t){this.body=t,this.type=7,this.join=null}function i(t){this.parent=t,this.type=11,this.body=null,this.body=new y(this)}function s(t){this.parent=t,this.type=10,this.props={}}function u(t,n){this.parent=t,this.type=P,this.body=null,this.arguments=[],this.next=null,this.body=n}function a(t,n){this.parent=t,this.type=F,this.optional=!1,this.sourceIndex=null,this.next=null,this.body=null,this.body=n}function p(t,n){this.parent=t,this.optional=!1,this.sourceIndex=null,this.next=null,this.body=null,this.type=D,this.parent=t,this.body=n}function h(t){this.parent=t,this.type=L,this.body=null,this.body=new b(this),this.body.body=new y(this.body)}function d(t,n){(null==t||null!=t.next&&!0!==t.optional)&&ke("Cannot read property '"+t.next.body+"' of undefined",n,g(t.next))}function v(t,n){return null!=t&&"object"==typeof t&&n in t}function q(){for(var t;G<W;){if(32<(t=H.charCodeAt(G)))return t;G++}return null}function Mt(t){for(var n,e=!1,r=39===t?"'":'"',t=G;-1<(n=H.indexOf(r,G))&&(G=n,92===H.charCodeAt(n-1));)e=!0,G++;return t=H.substring(t,G),t=!0===e?t.replace(bn[r],r):t}function $t(){var t,n=G,e=H.charCodeAt(G);if(34===e||39===e)return G++,t=Mt(e),G++,t;for(;;){if(G===W)break;if(36===(e=H.charCodeAt(G))||95===e)G++;else{if(!(48<=e&&e<=57||65<=e&&e<=90||97<=e&&e<=122))break;G++}}return H.substring(n,G)}function K(t,n){switch(t.type){case $:return t.body.push(n),n;case R:if(n.type===D||n.type===L)return t.next=n;case B:return t.body=n;case F:case P:case D:case L:return t.next=n}return m(H,G,"Invalid expression")}function X(t,n){if(null==t)return n;if(null==n)return t;if("object"==typeof t&&null!=t.length||(t=[t]),"object"!=typeof n||null==n.length)return-1===t.indexOf(n)&&t.push(n),t;for(var e=0,r=n.length;e<r;e++)-1===t.indexOf(n[e])&&t.push(n[e]);return t}function Rt(t){var n=t;t:for(;n.parent;){switch(n.parent.type){case $:case R:break t}n=n.parent}return function t(n,e){if(n===e||null==n)return null;if("object"!=typeof n)return n;if(null!=n.length&&"function"==typeof n.splice){for(var r=[],i=0,o=n.length;i<o;i++)r[i]=t(n[i],e);return r}var l={};for(var s in n)null!=n[s]&&"parent"!==s&&(l[s]=t(n[s],e));return l}(n,t.next)}x="-",w="+",_="*",ct="%",k="||",N="&&",ft="!",C="==",E="===",O="!=",A="!==",S=">",T=">=",j="<",I="<=",pt="->",ht=">>",dt="|",vt="^",mt="&",gt=20,yt=21,bt=22,xt=23,wt=24,_t=25,kt=26,Nt=27,Ct=28,Et=29,Ot=30,M=31,At=33,St=34,R=2,F=3,P=4,D=5,L=6,B=12,U=13,(c={".":$=1})[at="/"]=2,c[_]=2,c[x]=3,c[w]=3,c[S]=4,c[T]=4,c[j]=4,c[I]=4,c[C]=5,c[E]=5,c[O]=5,c[A]=5,c[dt]=5,c[vt]=5,c[mt]=5,c[N]=7,c[k]=7,ye(c),n.prototype.toString=function(){for(var t=this.body,n=t.length,e="",r=0;r<n;r++)0<r&&(e+=", "),e+=t[r].toString();return e},y=n,e.prototype.toString=function(){var t;return null!=(t=null==(t=this.body)?void 0:t.toString())?t:""},b=e,r.prototype.toString=function(){return Zt(this.body)?"'"+this.body.replace(/'/g,"\\'")+"'":this.body},tt=r,i.prototype.toString=function(){return"["+this.body.toString()+"]"},nt=i,s.prototype.nextProp=function(t){var n=new b(this);return this.props[t]=n},et=s,u.prototype.newArg=function(){var t=new y(this);return this.arguments.push(t),t},u.prototype.closeArgs=function(){0===this.arguments[this.arguments.length-1].body.length&&this.arguments.pop()},u.prototype.toString=function(){var t=this.arguments.map(function(t){return t.toString()}).join(", ");return this.body+"("+t+")"},rt=u,a.prototype.toString=function(){return null==this.next?this.body:"".concat(this.body,".").concat(this.next.toString())},it=a,p.prototype.toString=function(){return"."+this.body+(null==this.next?"":this.next.toString())},ot=p,h.prototype.getBody=function(){return this.body.body},h.prototype.toString=function(){return"["+this.body.toString()+"]"},lt=h,st=function(t,n){this.parent=t,this.prefix=n,this.type=B,this.body=null},ut=function(t){this.type=U,this.body=null,this.case1=new y(this),this.case2=new y(this),this.async=!1,this.observe=!1,this.body=t,this.async=t.async,this.observe=t.observe},Tt=function(t,n){t.type===R&&(t.body=null)},jt=function(t,n){for(var e=t;null!=e;){if(e.type===n)return e;e=e.parent}return null},It=function(t){if(t.type!==$)null!=t.body&&"object"==typeof t.body&&It(t.body);else{var n,e=t.body,r=0,i=e.length;if(0!==i){for(;r<i;r++)It(e[r]);for(r=1;r<i&&(o=e[r],l=e[r-1],!(c[l.join]>c[o.join]));r++);if(r!==i){for(n=[e[0]],r=1;r<i;r++){var o=e[r],l=e[r-1],s=c[l.join];if(s>c[o.join]&&r<i-1){for(var u,a=r;++r<i&&null!=(u=e[r].join)&&!(s<=c[u]););o=function(t){if(0===t.length)return null;var n=new y(t[0].parent);return n.join=t[t.length-1].join,n.body=t,n}(e.slice(a,r+1)),It(o)}n.push(o)}t.body=n}}}},Z={evalArguments:function(t,n,e,r,i){for(var o=t.arguments,l=[],s=-1,u=o.length;++s<u;)l[s]=z(o[s],n,e,r,i);return l}},m=function(t,n,e,r,i){return Ce(e+g(i),t.toString(),n,r,"expr")},g=function(t){for(var n=null,e=t;null==n&&null!=e;)n=e.node,e=e.parent;if(null!=n)return Oe(n);for(var r,i,e=t;null!=e;)null==i&&(i=e.sourceIndex),null==r&&(r=e.source),e=e.parent;return null!=r?"\n"+be(r,i||0):""},Y=function(t,n,e,r){var i,o,l,s,u=r,a=t,c=t.body;if("$c"!==c&&"$"!==c||(Ae("accessor.compo","Use `this` instead of `$c` or `$`."+g(t)),c="this"),"$u"===c&&(Ae("accessor.util","Use `_` instead of `$u`"+g(t)),c="_"),"$a"===c&&Ae("accessor.attr","Use `this.attr` instead of `$a`"+g(t)),"this"===c){var f,p,h=u;if(null!=(p=null!=(f=a.next)&&f.body)&&null==h[p]){if(f.type===P&&Xt(fn[p]))i=u,h=fn[p],a=f;else for(;;){if(null==(h=h.parent))break;if(null!=h[p]){h=(i=h)[p],a=f;break}}null==h&&(c="$."+p,a=f)}}else if("$a"===c)h=u&&u.attr;else if("_"===c)h=Te;else if("$ctx"===c)h=e;else if("$scope"===c){if(null!=(p=null!=(f=a.next)&&f.body)){for(;null!=u&&null==(h=null!=(i=u.scope)?i[p]:h);)u=u.parent;a=f}}else if("global"!==c||null!=n&&void 0!==n.global){if(null==(h=null!=n?(i=n)[c]:h))for(;null!=u&&null==(h=null!=(i=u.scope)?i[c]:h);)u=u.parent}else h=Kt;for(;;){if(null==h)return d(a,c),null;if(a.type===P){for(o=[],l=-1,s=a.arguments.length;++l<s;)o[l]=z(a.arguments[l],n,e,u);h=h.apply(i,o)}if(null==h||null==a.next)break;h=(i=h)[c=(a=a.next).type===L?z(a.body,n,e,u):a.body]}return h},Q=function(t,n,e,r,i){var o=r,l=t,s=t.body;if("$c"!==s&&"$"!==s||(Ae("accessor.compo","Use `this` instead of `$c` or `$`."+g(t)),s="this"),"$u"===s&&(Ae("accessor.util","Use `_` instead of `$u`"+g(t)),s="_"),"$a"===s)return Ae("accessor.attr","Use `this.attr` instead of `$a`"+g(t)),o&&o.attr;if("global"===s&&(null==n||void 0===n.global))return Kt;if("_"===s)return Te;if("$ctx"===s)return e;if("this"===s){var u,t=r;if(null==(u=null==l.next?null:l.next.body))return t;for(var a=t;null!=a;){if(v(a,u))return a;a=a.parent}return v(fn,u)&&(t[u]=fn[u]),t}if("$scope"===s){if(null==(u=null==l.next?null:l.next.body))return c;for(var c=null,a=r;null!=a;){if(null!=a.scope&&(null==c&&(c=a.scope),v(a.scope,u)))return a.scope;a=a.parent}return c}if(v(n,s))return n[s];for(c=null,a=r;null!=a;){if(null!=a.scope&&(null==c&&(c=a.scope),v(a.scope,s)))return a.scope[s];a=a.parent}return null},J=function(t,n,e,r,i,o){var l=t,s=n;do{if(null==l)return d(s.parent,a),null;var u=s.type;if(u===D)l=l[s.body];else if(u===L)var a=z(s.body,e,r,i,o),l=l[a];else{if(P!==u)return m("Syntax error: Invalid accessor type",u,s),null;u=l[s.body];if("function"!=typeof u)return ke(s.body+" is not a function",g(n)),null;var c=Z.evalArguments(s,e,i,i,o);l=u.apply(l,c)}}while(null!=l&&null!=(s=s.next));return l},bn={"'":/\\'/g,'"':/\\"/g,"{":/\\\{/g,">":/\\>/g,";":/\\>/g},l=Object.create(null),o=function(t,n,e){if(null==t)return null;if("string"!=typeof t)return t;var r=e;if(null==r&&null!=n)for(var i=n;null==r&&null!=i;)r=i.node,i=i.parent;return null!=(e=l[t])?e:l[t]=f(t,!1,r)},W=G=0,f=function(t,n,e){null==n&&(n=!1),G=0,W=(H=t).length,(V=new y(null,e)).source=t;var r=V,i=1;t:for(;;)if(G<W&&(u=H.charCodeAt(G))<33)G++;else{if(W<=G)break;var o=function(t){if(null==t&&G===W)return null;switch(t){case 40:return gt;case 41:return yt;case 123:return wt;case 125:return _t;case 91:return bt;case 93:return xt;case 44:return kt;case 46:return Nt;case 59:return Ot;case 43:return w;case 45:return 62===H.charCodeAt(G+1)?(G++,pt):x;case 42:return _;case 47:return at;case 37:return ct;case 61:return H.charCodeAt(++G)!==t?(m(H,G,"Assignment violation: View can only access model/controllers","="),null):H.charCodeAt(G+1)===t?(G++,E):C;case 33/*!*/:return 61===H.charCodeAt(G+1)?(G++,61===H.charCodeAt(G+1)?(G++,A):O):ft;case 62:var n=H.charCodeAt(G+1);return 61===n?(G++,T):62===n?(G++,ht):S;case 60:return 61===H.charCodeAt(G+1)?(G++,I):j;case 38:return H.charCodeAt(++G)!==t?mt:N;case 124:return H.charCodeAt(++G)!==t?dt:k;case 94:return vt;case 63:return Ct;case 58:return Et}if(65<=t&&t<=90||97<=t&&t<=122||95===t||36===t)return M;if(48<=t&&t<=57)return St;return 34!==t&&39!==t?(m(H,G,"Unexpected or unsupported directive",t),null):At}(u);if(null==o&&G<W)break;if(o===Ot){if(!0===n)return[V,G];break}if(!0===n){var l=r.parent;if(null!=l&&l.type===$&&null==l.parent&&o===M)return[V,G]}if(o===Ot)break;switch(o){case gt:r=K(r,new b(r)),r=K(r,new y(r)),G++;continue;case yt:var s=$;for(2===i&&(i=1,s=P);null!=(r=r.parent)&&r.type!==s;);if(r.type===P&&r.closeArgs(),null==(r=s===$?r.parent:r)){m(H,G,"OutOfAst Exception",u);break t}G++;continue;case wt:r=K(r,new et(r)),o=35,G++;break;case _t:for(;null!=r&&10!==r.type;)r=r.parent;G++;continue;case kt:if(2!==i){for(i=1;null!=(r=r.parent)&&r.type!==$&&10!==r.type;);if(G++,null==r){m(H,G,"Unexpected comma",u);break t}if(10!==r.type)continue;o=35;break}for(;null!=(r=r.parent)&&r.type!==P;);if(null==r){m(H,G,"OutOfAst Exception",u);break t}r=r.newArg(),G++;continue;case Ct:G++;var u=q(),a=r.type;if((a===F||a===L||a===D)&&46===u){G++,q(),o=32,r.optional=!0;break}if(63===u){o="??";break}r=(V=new ut(V)).case1;continue;case Et:r=V.case2,G++;continue;case Nt:o=48<=(u=H.charCodeAt(G+1))&&u<=57?St:(G++,u=32<u?u:q(),r.type===$?M:32);break;case pt:case ht:if((a=r.type)!==F&&a!==D&&a!==P)return m(H,G,"Unexpected accessor:"+o),null;if(null==(d=null==(d=jt(r,F))?jt(r,P):d))return m(H,G,"Ref not found"),null;var c=d.parent;if(c.type!==R)return m(H,G,"Ref is not in a statement"),null;Tt(c);var f=new b(c),p=new b(f);o===pt?p.async=!0:p.observe=!0,K(d.parent=p,d),K(f,p),K(c,f),G++,o===pt?V.async=!0:V.observe=!0,u=q(),o=32,r=f.parent;break;case bt:if((a=r.type)===F||a===L||a===D){(r=K(r,new lt(r))).sourceIndex=G,r=r.getBody(),G++;continue}r=(r=K(r,new nt(r))).body,G++;continue;case xt:for(;null!=(r=r.parent)&&r.type!==L&&11!==r.type;);G++;continue}if(r.type===$&&(r=K(r,new b(r))),x!==o&&ft!==o||null!=r.body)switch(o){case x:case w:case _:case at:case ct:case dt:case vt:case mt:case"??":case N:case k:case C:case E:case O:case A:case S:case T:case j:case I:for(;r&&r.type!==R;)r=r.parent;if(null==r.body)return m(H,G,"Unexpected operator",u),null;for(r.join=o;null!=(r=r.parent)&&r.type!==$;);if(null==r)return m(H,G,"Unexpected operator",u),null;G++;continue;case At:case St:if(null!=r.body&&null==r.join)return m(H,G,"Directive expected",u),null;At===o&&(G++,K(r,new tt(Mt(u))),G++),St===o&&K(r,new tt(function(){var t=G,n=!1,e=!1;for(;;){var r=H.charCodeAt(G);if(46===r){if(!0===n)return m(H,G,"Invalid number",r),null;n=!0}if(!((48<=r&&r<=57||46===r)&&G<W)){110===r&&(e=!0);break}G++}t=H.substring(t,G);if(e)return G++,BigInt(t);return+t}()));continue;case M:case 32:var h=G,d=$t();if(o===M){if("true"===(d="false"===(d="null"===d?null:d)?!1:d)&&(d=!0),r.type===$||r.type===R){if("await"===d){V.async=!0,r.async=!0;continue}if("observe"===d){V.observe=!0,r.observe=!0;continue}}if("string"!=typeof d){K(r,new tt(d));continue}}for(;G<W&&(u=H.charCodeAt(G))<33;)G++;if(40===u){i=2,G++;var v=new rt(r,d);32===o&&r.type===R?r.next=v:K(r,v),r=v.newArg();continue}(r=K(r,new(o===M?it:ot)(r,d))).sourceIndex=h;break;case 35:if(125===q())continue;v=$t();if(58!==q())return m(H,G,"Object parser. Semicolon expeted",u),null;G++,r=r.nextProp(v),o=M;continue}else r=K(r,new st(r,o)),G++}return null==r.body&&r.type===R?(m(H,G,"Unexpected end of expression",u),null):(It(V),V)},(t=Ft=Ft||{})[t.Value=0]="Value",t[t.Stream=1]="Stream",t[t.Promise=2]="Promise",function(){var r,l;function t(t,n,e,r,i){var o=l.call(this)||this;return o.deferred=t,o.root=n,o.model=e,o.ctx=r,o.ctr=i,o.cancellable=[],o.tick=o.tick.bind(o),o}!function(){function t(t,n){this.stream=t,this.cb=n}function n(){this.value=void 0,this._error=void 0,this._cbs=[],this.kind=Ft.Stream,this.canceled=!1,this.next=this.next.bind(this),this.error=this.error.bind(this),this.onInnerChanged=this.onInnerChanged.bind(this)}var r,i,e;function o(){return null!==e&&e.apply(this,arguments)||this}t.prototype.unsubscribe=function(t){var n;this.stream.unsubscribe(null!=(n=this.cb)?n:t)},On=t,n.prototype.next=function(t){t!==this.value&&this.onValue(t)},n.prototype.onValue=function(t){this._error=void 0,this.value=t,this.call(0,t)},n.prototype.error=function(t){this._error=t,this.call(1,t)},n.prototype.current=function(){return this.value},n.prototype.isBusy=function(){return void 0===this.value},n.prototype.fromStream=function(t,n){this._pipe=t,this._inner=n,0!==this._cbs.length&&(this._pipeSub=t.subscribe(this.next,this.error)),void 0===this.value&&void 0!==t.value&&(this.value=t.value),this._innerSub=null==(n=this._inner)?void 0:n.subscribe(this.onInnerChanged)},n.prototype.fromStreamOnce=function(t){function n(){r=!0,"function"==typeof t.unsubscribe?t.unsubscribe(i):null!=o&&o.unsubscribe()}var e=this,r=!1,i=function(t){r||(e.next(t),n())},o=t.subscribe(i,function(t){r||(e.error(t),n())});return{cancel:function(){n()}}},n.prototype.fromPromise=function(t){var n=this,e=!1;return t.then(function(t){e||n.next(t)},function(t){e||n.error(t)}),{cancel:function(){e=!0}}},n.prototype.subscribe=function(t,n,e){return null!=this._pipe&&0===this._cbs.length&&this._pipe.subscribe(this.next,this.error),this._cbs.push([t,n,!0===e?r:null]),void 0!==this.value&&this.onValue(this.value),new On(this,t)},n.prototype.unsubscribe=function(t){for(var n,e,r=0;r<this._cbs.length;r++)this._cbs[r][0]===t&&this._cbs.splice(r,1);null!=this._pipe&&0===this._cbs.length&&(null!=(n=(e=this._pipe).unsubscribe)&&n.call(e,this.next),null!=(e=null==(n=this._innerSub)?void 0:n.unsubscribe)&&e.call(n,this.onInnerChanged))},n.prototype.onInnerChanged=function(t){var n,e;null!=(e=null==(n=this._pipe)?void 0:n.unsubscribe)&&e.call(n,this.next),this._pipe=t,null!=this._pipe&&0<this._cbs.length&&this._pipe.subscribe(this.next,this.error),void 0!==t.value&&this.next(t.value)},n.prototype.call=function(t,n){for(var e=0;e<this._cbs.length;e++){var r=this._cbs[e],i=r[t],r=r[2];!0===(null==r?void 0:r.once)&&this._cbs.splice(e,1),i(n)}},En=n,r={once:!0},(this&&this.__extends||(i=function(t,n){return(i=Object.setPrototypeOf||{__proto__:[]}instanceof Array&&function(t,n){t.__proto__=n}||function(t,n){for(var e in n)Object.prototype.hasOwnProperty.call(n,e)&&(t[e]=n[e])})(t,n)},function(t,n){if("function"!=typeof n&&null!==n)throw new TypeError("Class extends value "+String(n)+" is not a constructor or null");function e(){this.constructor=t}i(t,n),t.prototype=null===n?Object.create(n):(e.prototype=n.prototype,new e)}))(o,e=En),o.prototype.resolve=function(t){this.next(t)},o.prototype.reject=function(t){this.error(t)},o.prototype.then=function(t,n){var e;void 0!==this._error?null!=n&&n(this._error):void 0!==this.value?null!=t&&t(this.value):(e=this.kind===Ft.Stream?null:l,this._cbs.push([t,n,e]),null!=this._pipe&&1===this._cbs.length&&("subscribe"in this._pipe?this._pipe.subscribe(this.next,this.error):"then"in this._pipe&&this._pipe.then(this.next,this.error)))},Cn=o;var l={once:!0}}(),(this&&this.__extends||(r=function(t,n){return(r=Object.setPrototypeOf||{__proto__:[]}instanceof Array&&function(t,n){t.__proto__=n}||function(t,n){for(var e in n)Object.prototype.hasOwnProperty.call(n,e)&&(t[e]=n[e])})(t,n)},function(t,n){if("function"!=typeof n&&null!==n)throw new TypeError("Class extends value "+String(n)+" is not a constructor or null");function e(){this.constructor=t}r(t,n),t.prototype=null===n?Object.create(n):(e.prototype=n.prototype,new e)}))(t,l=Cn),t.prototype.subscribe=function(t,n,e){for(var r=0;r<this.deferred.length;r++){var i=this.deferred[r];i.kind===Ft.Stream&&i.subscribe(this.tick)}return l.prototype.subscribe.call(this,t,n,e)},t.prototype.unsubscribe=function(t){l.prototype.unsubscribe.call(this,t);for(var n=0;n<this.deferred.length;n++){var e=this.deferred[n];e.kind===Ft.Stream&&e.unsubscribe(this.tick)}},t.prototype.tick=function(){for(var t=[],n=0;n<this.deferred.length;n++){var e=this.deferred[n];if(e.isBusy())return;t[n]=e.current()}var r=z(this.root,this.model,this.ctx,this.ctr,t);this.next(r)},t.prototype.cancel=function(){this.deferred.forEach(function(t){return t.cancel()}),this.cancellable.forEach(function(t){return t.cancel()}),this.cancellable.length=0},t.prototype.fromStreamOnce=function(t){t=l.prototype.fromStreamOnce.call(this,t);return this.cancellable.push(t),t},t.prototype.fromPromise=function(t){t=l.prototype.fromPromise.call(this,t);return this.cancellable.push(t),t},_n=t}(),function(){!function(){var r,e,t=this&&this.__extends||(r=function(t,n){return(r=Object.setPrototypeOf||{__proto__:[]}instanceof Array&&function(t,n){t.__proto__=n}||function(t,n){for(var e in n)Object.prototype.hasOwnProperty.call(n,e)&&(t[e]=n[e])})(t,n)},function(t,n){if("function"!=typeof n&&null!==n)throw new TypeError("Class extends value "+String(n)+" is not a constructor or null");function e(){this.constructor=t}r(t,n),t.prototype=null===n?Object.create(n):(e.prototype=n.prototype,new e)}),n=(An=function(t){return new(de(t)?a:ve(t)?p:l)(t)},t(i,e=Cn),i);function i(t){var n=e.call(this)||this;return n.ctx=t,n.kind=Ft.Promise,n.ctx=t,n}t(s,o=n),s.prototype.cancel=function(){};var o,l=s;function s(t){var n=o.call(this,t)||this;return n.resolve(t),n}t(c,u=n),c.prototype.onSuccess=function(t){this.canceled||this.resolve(t)},c.prototype.onFail=function(t){this.canceled||this.reject(t)},c.prototype.cancel=function(){this.canceled=!0};var u,a=c;function c(t){var n=u.call(this,t)||this;return n.onSuccess=n.onSuccess.bind(n),n.onFail=n.onFail.bind(n),t.then(n.onSuccess,n.onFail),n}t(h,f=n),h.prototype.onValue=function(t){this.canceled||(this.cancel(),this.resolve(t))},h.prototype.cancel=function(){this.canceled=!0,this.ctx.unsubscribe(this.onValue)};var f,p=h;function h(t){var n=f.call(this,t)||this;return n.onValue=n.onValue.bind(n),t.subscribe(n.onValue),n}}();var r,i,t=this&&this.__extends||(r=function(t,n){return(r=Object.setPrototypeOf||{__proto__:[]}instanceof Array&&function(t,n){t.__proto__=n}||function(t,n){for(var e in n)Object.prototype.hasOwnProperty.call(n,e)&&(t[e]=n[e])})(t,n)},function(t,n){if("function"!=typeof n&&null!==n)throw new TypeError("Class extends value "+String(n)+" is not a constructor or null");function e(){this.constructor=t}r(t,n),t.prototype=null===n?Object.create(n):(e.prototype=n.prototype,new e)}),o=(kn=function(t,n){if(void 0===n&&(n=[]),null==t)return n;if(Qt(t)){for(var e=0;e<t.length;e++)kn(t[e],n);return n}var r=t,i=r.type;if(i===R){if(!0===r.observe)return r.preResultIndex=n.length,n.push(new o(r)),n;if(!0===r.async)return r.preResultIndex=n.length,n.push(new o(r,Ft.Promise)),n}switch(i){case $:kn(r.body,n);break;case P:kn(r.arguments,n);break;case F:kn(r.next,n);break;case R:case B:case U:kn(r.body,n)}return n},t(n,i=Cn),n.prototype.process=function(t,n,e){var r=this;switch(this.deferExp=wn(this.statement,t,n,e),this.deferExp.kind){case Ft.Value:case Ft.Promise:this.kind=Ft.Promise;break;case Ft.Stream:this.kind=Ft.Stream}return this.deferExp.then(function(t){r.ctx=An(t),r.ctx.then(function(t){r.resolve(t)},function(t){this.reject(t)})},function(t){return r.reject(t)}),this},n.prototype.subscribe=function(t,n){return 0===this._cbs.length&&this.deferExp.subscribe(this.next),i.prototype.subscribe.call(this,t,n)},n.prototype.unsubscribe=function(t){i.prototype.unsubscribe.call(this,t),0===this._cbs.length&&this.deferExp.unsubscribe(this.next)},n.prototype.cancel=function(){this.deferExp&&this.deferExp.cancel(),this.ctx&&this.ctx.cancel()},n);function n(t,n){var e=i.call(this)||this;return e.statement=t,e.kind=null!=n?n:e.kind,e}}(),function(){function a(t,n,e,r){var i=qn(t,Un),n=n.apply(t,r);return s(t,i,e,r,n),n}function c(t,n,e,r){var i=qn(t,Un),o=n.apply(t,r),l=t[Pt];return null!=l[Hn]||(l[Hn]=setTimeout(function(){l[Hn]=null,s(t,i,e,r,o)})),o}function s(t,n,e,r,i){if(0!==n.length){var o=t[Pt];if(null!=o[Vn])o[Vn][Un]=1;else for(var l,s=n.length,u=-1;++u<s;)"function"==typeof(l=n[u])&&l(t,e,r,i)}}function l(s,u,a,c){var t=c.length;if(!(1<t&&!1===te(s,c))){var n=1<t?zn(s,c):s,t=c[t-1],f=n[t];if("length"===t){var e=Zn(n);if(null!=e)return void Qn(n,e,function(){for(var t=a.length,n=-1;++n<t;)a[n].apply(null,arguments)})}e=qn(n)[Gn];!0!==e[t]&&(e[t]=!0,Wn(n,t,{get:function(){return f},set:function(t){if(t!==f){var n=a.length,e=f,r=Zn(e);if(null!=r)for(var i=0;i<n;i++)Jn(e,r,a[i]);var o=Zn(f=t);if(null!=o)for(i=0;i<n;i++)Qn(t,o,a[i]);if(null!=s[Pt][Vn])s[Pt][Vn][u]=1;else{for(i=0;i<a.length;i++){var l=a[i];l(t),l!==a[i]&&i--}ne(s,u,e),ee(s,c,e,f,a)}}},configurable:!0,enumerable:!0}))}}function u(t,n,e){t=qn(t,n);return!1===Ut(t,e)&&t.push(e),t}function f(t,n,e){var r=null==t?null:t[n];return"function"!=typeof r?(console.error("Not a function",n),null):r.apply(t,e)}function p(t,n){for(var e,r=t;null!=r;){if(h(e=r.scope,n))return e;r=r.parent}return null}function h(t,n){return 63===n.charCodeAt(n.length-1)&&(n=n.slice(0,-1)),null!=t&&n in t}function d(t,n,e,r,i){n=Pe(n,e,null,r);if(null!=n)if("string"==typeof n)v(t,e,r,n,i);else for(var o=n,l=o.length,s=-1;++s<l;){var u=o[s];if("string"==typeof u){if(95===u.charCodeAt(0)&&46===u.charCodeAt(0))continue}else if("object"==typeof u&&"_"===u.ref)continue;v(t,e,r,u,i)}}function v(t,n,e,r,i){r=ie(r,n,null,e);null!=r&&(n=r[0],e=r[1],null!=n&&t(n,e,i))}var e,n,t,m,r,g;function i(t,n,e,r,i){var o=g.call(this)||this;return o.value=t,o.astNode=n,o.model=e,o.ctx=r,o.ctr=i,o.kind=Ft.Stream,o.tick=o.tick.bind(o),o.next(t),o}Pt="__observers",Un="__mutators",Hn="__dfrTimeout",Vn="__dirty",e="__rebinders",Gn="__proxies",Wn=Object.defineProperty,zn=function(t,n){for(var e=-1,r=n.length-1;++e<r;){var i=n[e];null==t[i]&&(t[i]={}),t=t[i]}return t},qn=function(t,n){var e=t[Pt];if(null==e&&Wn(t,Pt,{value:e={__dirty:null,__dfrTimeout:null,__mutators:null,__rebinders:{},__proxies:{}},enumerable:!1}),null==n)return e;t=e[n];return null==t?e[n]=[]:t},Kn=function(t,n){t=t[Pt];return null==t?null:t[n]},Xn=function(t){var n=t[e];return null==n&&Wn(t,e,{value:n={},enumerable:!1}),n},Yn=function(t,n){for(var e="",r=t.length,i=n-1;++i<r;)i!==n&&(e+="."),e+=t[i];return e},Qn=function(t,n,e){var r=n.methods,i=n.throttle,n=qn(t,Un);if(0===n.length)for(var o,l,s=r.length,u=-1;++u<s;)null!=(l=t[o=r[u]])&&(t[o]=function(t,n,e,r){var i=!0===r?c:a;return function(){return i(t,n,e,qt.call(arguments))}}(t,l,o,i));n[n.length++]=e},Jn=function(t,n,e){t=Kn(t,Un);null!=t&&(void 0===e?t.length=0:Bt(t,e))},n={Array:{throttle:!(Zn=function(t){return!1===Yt(t)?null:Jt(t)?n.Array:he(t)?n.Date:null}),methods:["push","unshift","splice","pop","shift","reverse","sort","remove"]},Date:{throttle:!0,methods:["setDate","setFullYear","setHours","setMilliseconds","setMinutes","setMonth","setSeconds","setTime","setUTCDate","setUTCFullYear","setUTCHours","setUTCMilliseconds","setUTCMinutes","setUTCMonth","setUTCSeconds"]}},te=function(t,n){d=t;for(var e,d,r=function(t,n){var e=d,r=t,i=n,o=e[Pt];if(null!=o)for(var l in o)if(0===l.indexOf(r)){var s=o[l].slice(0),u=s.length,a=0;if(0!==u){var c=nn(e,l),f=l.substring(r.length),p=nn(i,f);for(a=0;a<u;a++){var h=s[a];Tn(e,l,h),null!=i&&"object"==typeof i&&Tn(i,f,h)}if(p!==c)for(a=0;a<u;a++)s[a](c);for(a=0;a<u;a++)Sn(e,l,s[a])}}},i="",o=n.length-1,l=0,s=t;l<o;l++)if(!function(t,n,e,r){var i,o,l,s;null==(n[Pt]&&n[Pt][e])&&(i=n[e],l=Xn(n),null!=(s=l[e])?null==s[t]&&(s[t]=r):((s=l[e]={})[t]=r,Wn(n,e,{get:function(){return i},set:function(t){if(t!==i)for(var n in o=i,i=t,s)s[n](n,o)},configurable:!0,enumerable:!0})))}(i+=(e=n[l])+".",s,e,r),null==(s=s[e])||"object"!=typeof s)return!1;return!0},ne=function(t,n,e){var r=t[Pt];if(null!=r)for(var i in r)if(0===i.indexOf(n+".")){var o,l,s=r[i].slice(0),u=s.length,a=0;if(0!==u){for(var c=nn(t,i),a=0;a<u;a++)l=s[a],Tn(t,i,l),null!=e&&"object"==typeof e&&(o=i.substring(n.length+1),Tn(e,o,l));for(a=0;a<u;a++)s[a](c);for(a=0;a<u;a++)Sn(t,i,s[a])}}},ee=function(t,n,e,r,i){var o=0,l=n.length,s=t,u=i.slice(0);do{if(null==(s=s[n[o]]))return;var a=s[Pt];if(null!=a){var c=a[Yn(n,o+1)];if(null!=c)for(var f=0;f<c.length;f++){var p=c[f];-1===u.indexOf(p)&&(p(r),u.push(p))}}}while(++o<l-1)},(t||(t={})).add=function(t,n,e){if(null==t)un('Not possible to add the observer for "'.concat(n,'" as the model is undefined.'));else{var r=n.split(".");if(function t(n,e,r,i){if(null==n)return!1;if(r<e.length-1&&t(n[e[r]],e,r+1,i))return!0;var o=n[Pt];if(null==o)return!1;e=Yn(e,r);r=o[e];if(null==r)return null!=(r=o[Gn])&&!0===r[e]&&(u(n,e,i),o=nn(n,e),(r=Zn(o))&&Qn(o,r,i),!0);u(n,e,i);return!0}(t[r[0]],r,1,e))return 1===(i=u(t,n,e)).length&&0!==(o=r.splice(0,-1)).length&&l(t,n,i,o),void(1<r.length&&te(t,r));var i=u(t,n,e),o=(1===i.length&&l(t,n,i,r),nn(t,n)),i=Zn(o);null!=i&&Qn(o,i,e)}},Sn=t.add,Rn=function(t,n,e){for(var r=n.split("."),i=r.length,o=-1,l=t;++o<i&&null!=(l=l[r[o]]);)if(null!=l[Pt]){if(Rn(l,r.slice(o+1).join("."),e))return!0;break}t=t[Pt];return null!=t&&null!=t[n]&&Ut(t[n],e)},Tn=function(t,n,e){if(null==t)un('Not possible to remove the observer for "'.concat(n,'" as current model is undefined.'));else{for(var r=n.split("."),i=r.length,o=-1,l=t;++o<i&&null!=(l=l[r[o]]);)if(null!=l[Pt]){Tn(l,r.slice(o+1).join("."),e);break}var s=Kn(t,n),s=(null!=s&&(void 0===e?s.length=0:Bt(s,e)),nn(t,n)),t=Zn(s);null!=t&&Jn(s,t,e)}},Fn=function(t){t=t[Pt];null!=t&&(t[Vn]={})},Pn=function(t){var n,e,r,i,o,l=t[Pt],s=null==l?null:l[Vn];if(null!=s)for(n in l[Vn]=null,s)if(0!==(i=null==(e=t[Pt][n])?0:e.length))for(o=-1,r=n===Un?t:nn(t,n);++o<i;)e[o](r)},Dn=function(t,n){var e=Zn(t);null!=e&&Qn(t,e,n)},Ln=function(t,n){Jn(t,null,n)},re=function(t,n,e){var r=n.lastIndexOf(".");if(-1===r)return f(t,n,e);for(var i=t,o=-1;null!=i&&o!==r;)var l=o,o=n.indexOf(".",o),i=i[n.substring(l+1,o)];return f(i,n.substring(r+1),e)},m=[null,null],ie=function(t,n,e,r){n=function(t,n,e){if(null!=t){if("object"==typeof t)return null==(r=cn(t.accessor,n,null,e))||"object"!=typeof r?null:(m[0]=r,m[1]=t.ref,m);var r=t,t=r.split(".");if(1<t.length){var i,o,l=t[0];if("this"===l||"$c"===l||"$"===l)return i=function(t,n){var e=t;for(;null!=e;){if(h(e,n))return e;e=e.parent}return e}(e,t[1]),o=l.length+1,m[0]=i,m[1]=r.substring(o),m;if("$scope"===l)return i=p(e,t[1]),o=7,m[0]=i,m[1]=r.substring(o),m}l=null;return null==(l=null==(l=h(n,t[0])?n:l)?p(e,t[0]):l)&&(l=n),m[0]=l,m[1]=r,m}}(t,n,r);return null==n||null==n[0]?(_e("Observable host is undefined or is not allowed: "+t.toString(),r),null):n},jn=function(t,n,e,r,i,o){if("."!==t){if(!0!==(null==o?void 0:o.propertiesOnly))if(Re(t)===$e){o=wn(t,n,e,r);if(null!=o&&o.subscribe)return o.subscribe(i)}return d(Sn,t,n,r,i),{unsubscribe:function(){In(t,n,r,i)}}}null!=n&&Dn(n,i)},In=function(t,n,e,r,i){"."===t?null!=n&&Ln(n,r):d(Tn,t,n,e,r)},Mn=function(t,n,e,r,i){t=ie(t,n,e,r);return null!=t?(n=t[0],e=t[1],re(n,e,i)):null},$n=function(r,i,o,l,s){var u=this;return Bn(function(){for(var t=[],n=0;n<arguments.length;n++)t[n]=arguments[n];var e=cn(r,i,o,l);t[0]=null==e?"":e,s.apply(u,t)})},Bn=function(t){var n=0;return function(){if(1<++n)return n=0,void sn("<listener:expression> concurrent binder");t.apply(this,qt.call(arguments)),n--}},(this&&this.__extends||(r=function(t,n){return(r=Object.setPrototypeOf||{__proto__:[]}instanceof Array&&function(t,n){t.__proto__=n}||function(t,n){for(var e in n)Object.prototype.hasOwnProperty.call(n,e)&&(t[e]=n[e])})(t,n)},function(t,n){if("function"!=typeof n&&null!==n)throw new TypeError("Class extends value "+String(n)+" is not a constructor or null");function e(){this.constructor=t}r(t,n),t.prototype=null===n?Object.create(n):(e.prototype=n.prototype,new e)}))(i,g=Cn),i.prototype.subscribe=function(t,n){return 0===this._cbs.length&&(this.dispose=jn(this.astNode,this.model,this.ctx,this.ctr,this.tick,o)),g.prototype.subscribe.call(this,t,n)},i.prototype.unsubscribe=function(t){g.prototype.unsubscribe.call(this,t),null!=(t=this.dispose)&&t.unsubscribe(),this.dispose=null},i.prototype.tick=function(){var t=z(this.astNode,this.model,null,this.ctr);this.next(t)},Nn=i;var o={propertiesOnly:!0}}(),xn=function(t,n,e,r){t=wn(t,n,e,r);return t.kind,Ft.Stream,t},wn=function(i,o,l,s){var t,n,u=kn(i.body),a=new _n(u,i,o,l,s);if(0===u.length)return null==(t=z(i,o,l,s))&&m(i,null,"Awaitable is undefined"),!0===i.observe?(n=void 0,!1===ve(t)?t=new Nn(t,i,o,l,s):n=new Nn(t,i,o,l,s),a.kind=Ft.Stream,a.fromStream(t,n)):(a.kind=Ft.Promise,ve(t)?a.fromStreamOnce(t):de(t)?a.fromPromise(t):a.next(t)),a;for(var c=u.length,f=null,e=c;-1<--e;)u[e].process(o,l,s).then(r,p);function r(){if(0==--c&&null==f){for(var t=[],n=0;n<u.length;n++){var e=u[n];t[n]=e.current()}var r=z(i,o,l,s,t);a.resolve(r)}}function p(t){(f=t)===t&&a.reject(f)}return a},z=function(t,n,e,r,i){if(null==t)return null;var o,l,s=t.type;if($===s){for(var u,a=void 0,c=0,f=t.body.length;c<f;c++){if(o=t.body[c],null!=a){if(a.join===k&&d)return d;if("??"===a.join&&null!=d)return d}if(u=z(o,n,e,r,i),null==a||null==a.join)a=o,d=u;else{if(a.join===N)if(d)d=u;else for(;c<f&&t.body[c].join!==k;c++);if(a.join===k){if(u)return u;d=u,a=o}else if("??"===a.join){if(null!=u)return u;d=u,a=o}else{switch(a.join){case x:d-=u;break;case w:d+=u;break;case at:d/=u;break;case _:d*=u;break;case ct:d%=u;break;case dt:d|=u;break;case vt:d^=u;break;case mt:d&=u;break;case O:d=d!=u;break;case A:d=d!==u;break;case C:d=d==u;break;case E:d=d===u;break;case S:d=u<d;break;case T:d=u<=d;break;case j:d=d<u;break;case I:d=d<=u}a=o}}}return d}if(R===s)return d=(!0===t.async||!0===t.observe)&&-1<t.preResultIndex&&null!=i?i[t.preResultIndex]:z(t.body,n,e,r,i),null==t.next?d:J(d,t.next,n,e,r,i);if(7===s)return t.body;if(11===s){for(var p=t.body.body,h=p.length,c=-1,d=new Array(h);++c<h;)d[c]=z(p[c],n,e,r,i);return d}if(10===s){d={};var v,m=t.props;for(v in m)d[v]=z(m[v],n,e,r,i);return d}if(F===s||P===s)return d=Q(t,n,e,r),s===P&&(Xt(d)?(l=Z.evalArguments(t,n,e,r,i),d=d.apply(null,l)):we(t.body+" is not a function",g(t))),null!=t.next?J(d,t.next,n,e,r,i):d;if(L===s||D===s)return Y(t,n,e,r);if(B===s)switch(d=z(t.body,n,e,r,i),t.prefix){case x:d=-d;break;case ft:d=!d}return U===s&&(d=z(t.body,n,e,r,i),d=z(d?t.case1:t.case2,n,e,r,i)),d},Ie=1,Me=2,$e=3,Re=function(t){t="string"==typeof t?f(t):t;if(null!=t){if(t.observe)return $e;if(t.async)return Me}return Ie},Le={parse:De=f,eval:cn=function(t,n,e,r,i){if("."===t)return n;t=o(t,r,i);return null==t?null:!0===t.observe||!0===t.async?xn(t,n,e,r):z(t,n,e,r,null)},varRefs:Pe=function(t,n,e,r){return function t(n,e,r,i){if(null==n)return null;var o,l,s=n.type;if($===s)for(var u=n.body,a=u.length,c=-1;++c<a;)l=t(u[c],e,r,i),o=X(o,l);if(F===s||D===s||L===s){for(var f=n.body,p=n.next;null!=p;){if(h=p.type,P===h)return t(p,e,r,i);if(F!==h&&D!==h&&L!==h)return un("Ast Exception: next should be a symbol/function ref"),null;var h=h===L?z(p.body,e,r,i):p.body;if("string"!=typeof h)return sn("Can`t extract accessor name",f),null;f+="."+h,p=p.next}return f}switch(s){case R:case B:case U:l=t(n.body,e,r,i),o=X(o,l)}U===s&&(l=t(n.case1,e,r,i),o=X(o,l),l=t(n.case2,e,r,i),o=X(o,l));if(P===s){for(var d=n.arguments,a=d.length,c=-1;++c<a;)l=t(d[c],e,r,i),o=X(o,l);l=null;var v=n;t:for(;v=v.parent;)switch(v.type){case F:case D:case L:l=v.body+(null==l?"":"."+l);break;case $:case R:break t;default:l=null;break t}null!=l&&(o=X(o,l)),n.next&&(l=t(n.next,e,r,i),o=X(o,{accessor:Rt(n),ref:l}))}return o}("string"==typeof t?o(t):t,n,e,r)},evalStatements:Fe=function(t,n,e,r,i){for(var o=f(t,!1,i).body,l=[],s=o.length,u=-1,a=new y;++u<s;)a.body.push(o[u]),null==o[u].join&&(l.push(z(a,n,e,r)),a.body.length=0);return l}},je("expression",function(t,n,e,r,i,o,l,s){l="compo-attr"===l||"compo-prop"===l?i.parent:i;return cn(t,n,e,l,s)})}(),!function(){var rt,it,ot,lt,st,ut,at,ct,ft,pt,It,ht,dt,vt,mt,gt,yt,Mt,$t,bt,xt,wt,_t,kt,Nt,Rt,Ct,Et,Ot,Ft,At,Pt,Dt,St,Lt,Bt,Ut,Ht,Tt,Ut,Ht,jt,Vt,Ct,Et,Ot,vt,u,rt,it,ot,d,Ct,Et,Ot,st,ut,at,ct,ft,pt,It,ht,dt,st,ut,at,ct,ft,pt,It,ht,dt,Ct,Et,Ot,C,v,xt,mt,gt,yt,Mt,$t,lt,Tt,d,n,jt,rt,it,ot,bt,u,v,m,U,Gt;!function(){m=function(t){return"string"!=typeof t?t:vn(t)},U=function(t){return Kt[t]||e[t]||n[t]};var n=Kt.atma||{},e=r||{};function t(){for(var t=0;t<arguments.length;t++){var n=U(arguments[t]);if(null!=n)return n}return null}hn=t("jQuery","Zepto","$"),t("Class"),Gt=function(t){hn=t}}(),!function(){function o(t,n,e){var r,i={};for(r in n)!function(t,n,e,r,i){var l,s=63===n.charCodeAt(0),u=null,o=s?n.substring(1):n,a=r?f(o,e):o,c=null,r=typeof e;"string"==r?c="string"===e||"number"===e||"boolean"===e?p[e]:(s=!0,u=e,h.any()):"boolean"==r||"number"==r?(s=!0,c=p[r],u=e):"function"==r?c=e:null==e?c=h.any():e instanceof RegExp?c=h.regexp(e):"object"==typeof e&&(c=h.options(e),void 0!==(u=e.default)&&(s=!0));null==c?un("Function expected for the attr. handler",n):(l=Xt(u)?u:null,t[a]=null,t=null,i[o]=function(t,n,e,r,i,o){if(null==e)return!1===s?Error("Expected attribute ".concat(n)):(null!=l?t[a]=l.call(t,r,i,o):null!=u&&(t[a]=u),null);o=c.call(t,e,r,i,n);return o instanceof Error?o:(t[a]=o,null)})}(t,r,n[r],e,i);return i}function l(u){return function(t,n,e,r){for(var i in u){var o=u[i],l=n[i],o=o(t,i,l,e,r,n);if(null!=o)return s=t,i=i,l=l,(o=o).message="".concat(s.compoName," - attribute '").concat(i,"': ").concat(o.message),dt(s,o),un(o.message,". Current: ",l),!1}var s;return!0}}function F(t,n){return n.toUpperCase()}function f(t,n){if(null!=n&&"function"!=typeof n&&null!=n.name)return n.name;n=t;return(n=120!==n.charCodeAt(0)?"x-"+n:n).replace(/-(\w)/g,F)}function s(t){var n=t.meta;return n=null==n?t.meta=on(fn.meta):n}var p,h,n,i,P,D,r,u,L,a,c,B,d,v,m,U,g,H,y,b,x,e,w,_,V,k,G,W,N,C,z,q,K,E,O,X,A,S,T,Y,Q,j,I,M,J;function Z(t){var n=t.template;if(null==n){var e=t.attr;if(null==e)return null;if(null==(n=e.template))return null;delete t.attr.template}if("object"==typeof n)return n;if(Zt(n)){if(35===n.charCodeAt(0)&&/^#[\w\d_-]+$/.test(n)){e=Wt.getElementById(n.substring(1));if(null==e)return sn("Template not found by id:",n),null;n=e.innerHTML}return dn(n)}return sn("Invalid template",typeof n),null}function $(t,n,e){var r,t=t.slots;null!=t&&!1!==t.hasOwnProperty(n)&&((r=null==(r=t.__disabled)?t.__disabled={}:r)[n]=!1===e)}function tt(t,r,i){null==t.$?sn("Controller has no elements to toggle state"):hn().add(t.$.filter("[data-signals]")).add(t.$.find("[data-signals]")).each(function(t,n){var e=n.getAttribute("data-signals");null!=e&&-1!==e.indexOf(r)&&n[!0===i?"removeAttribute":"setAttribute"]("disabled","disabled")})}function t(t,n){var e=t.replace(/\s+/g,""),r=Pe(e);this.cb=n,this.slots=[],this.flags={},this.expression=e;for(var i=0;i<r.length;i++){var o=r[i];this.flags[o]=0,this.slots[i]={name:o,action:e[e.indexOf(o)-1],index:i}}}function R(t,n){nt(t,n||t)}function nt(t,m){Se("x-".concat(t),"client",function(t,n,e,r,i,o){for(var l=i,s=o,u=n,a=m,c=t===o,i=-1!==u.indexOf(";"),f="",p=i?u.split(";"):null,h=i?p.length:1,d=0;d<h;d++){var v=function(t,n,e,r,i){var o=G.exec(e);if(null==o)return un("Signal definition is not resolved ".concat(e,". The pattern is: (source((sourceArg))?:)?signal((expression))?")),null;var l=o[2],s=o[4],u=o[5],o=o[7];null!=r&&(s=l,l=r);r=function(o,l,s){return!1!==_t(o,l,-1)?function(t){if(1<arguments.length&&(i=qt.call(arguments,1)),null!=s){for(var n,e=o;null!=e&&null==n;)n=e.model,e=e.parent;var r=Fe(s,n,null,o),i=null==i?r:i.concat(r)}wt(o,l,t,i,-1)}:null}(n,u,o);if(!l)return un("Signal: Eventname is not set",e),null;if(!r)return sn("Slot not found:",u),null;if(!i)return Ct(t,l,r,s,n),u;ft(n,"slots."+l,r)}(l,s,null==p?u:p[d],a,c);null!=v&&(f+=",".concat(v,","))}""!==f&&(i="data-signals",null!=(n=l.getAttribute(i))&&(f=n+f),l.setAttribute(i,f))})}function et(t,n,e,r,i){var o=/(\d+m?s)\s*([\w\-]+)?/.exec(i);this.duration=function(t,n){if(null==t)return un("Easing: Invalid duration in "+n),0;n=parseFloat(t);if(-1<t.indexOf("ms"))return n;if(-1<t.indexOf("s"))return 1e3*n;throw Error("Unsupported duration:"+t)}(o[1],i),this.timing=function(t){if(null==t)return E.linear;var n=E[t];return!1!==Xt(n)?n:(un("Unsupported timing:"+t+". Available:"+Object.keys(E).join(",")),E.linear)}(o[2]),this.start=+e,this.end=+r,this.diff=this.end-this.start,this.key=t,this.prop=n,this.animating=!0}rt=f,p={string:function(t){return"string"==typeof t?t:Error("String")},number:function(t){t=Number(t);return t==t?t:Error("Number")},boolean:function(t,n,e,r){return"boolean"==typeof t?t:t===r||("true"===t||"1"===t||"false"!==t&&"0"!==t&&Error("Boolean"))}},h={regexp:function(n){return function(t){return n.test(t)?t:Error("RegExp")}},any:function(){return function(t){return t}},options:function(t){var o=t.type,l=t.default||n[o],s=t.validate,u=t.transform;return function(t,n,e,r){if(!t)return l;if(null!=o){var i=p[o];if(null!=i&&(t=i.apply(this,arguments))instanceof Error)return t}if(null!=s){i=s.call(this,t,n,e);if(i)return Error(i)}return t=null!=u?u.call(this,t,n,e):t}}},n={string:"",boolean:!(it=function(t,n){var e,r=s(t),i=r.attributes;null!=i&&(e=o(t,i,!0),r.readAttributes=l(e)),null!=r.properties&&(e=o(t,i,!1),r.readProperties=l(e))}),number:0},ot=function(t){var m,t=s(t),n=t.arguments;if(null!=n){for(var e=n.length;-1<--e;)"string"==typeof n[e]&&(n[e]={name:n[e],type:null});t.readArguments=(m=n,function(t,n,e,r){var i=m,o=n,l=e,s=r,u=null;if(null==t){var a=i.length;for(u=new Array(a);-1<--a;)u[a]=cn(i[a].name,o,l,s)}else u=Fe(t,o,l,s);for(var c={},f=u.length,p=i.length,a=-1;++a<f&&a<p;){var h,d,v=u[a];null==v&&null!=(h=i[a].type)&&"string"==typeof(d=h)&&(null==(d=cn(h,o,l,s))?_e(h+" was not resolved",s):v=Xe.resolve(d)),c[i[a].name]=v}return c})}},lt={create:function(t){var n=t.ID;null==n?sn("Component should have an ID"):i[n]=t},resolveCompo:function(t,n){if(null==t)return null;var e;do{var r="function"==typeof t.getAttribute?t.getAttribute("x-compo-id"):null;if(null!=r){null==e&&(e=r);r=i[r];if(null!=r&&null!=(r=T(r,{key:"ID",selector:e,nextKey:"components"})))return r}}while(null!=(t=t.parentNode)&&1===t.nodeType);return e&&!0!==n&&sn("No controller for ID",e),null},removeCompo:function(t){t=t.ID;null!=t&&(i[t]=void 0)},getByID:function(t){return i[t]}},i={},zt=function(t,n,e){if(null==e&&(e=t),null==t)return t;for(var r=t.length,i=0;i<r;i++)n.call(e,t[i],i);return e},oe=function(t,n){if(null==t)return-1;for(var e=t.length,r=0;r<e;r++)if(t[r]===n)return r;return-1},le=function(t,n){n=oe(t,n);return-1!==n&&(t.splice(n,1),!0)},se=function(t,e,n){var r=new Array(t.length);return zt(t,function(t,n){r[n]=e.call(this,t,n)},n),r},ue=function(t,n,e){for(var r=t.length,i=0;i<r;i++)if(n.call(e||t,t[i],i))return!0;return!1},P={async:!0,resume:null,await:function(t,n){var e;!0===n?xt.await(this).then(t):!1===this.async?t():null==this.resume?this.resume=t:(e=this.resume,this.resume=function(){e.call(this),t.call(this)})}},D=ln(tn,{isReady:!(xt={pause:function(t,n){null!=n&&(null==n.defers&&(n.defers=[]),null==n.resolve&&rn(n,tn.prototype),n.async=!0,n.defers.push(t),n.defer()),rn(t,P);var e=r.wrap(t);return function(){r.unwrap(t,e,!0,!1),xt.resume(t,n),r.unwrap(t,e,!1,!0)}},resume:function(t,n){if(t.async=!1,t.resume&&t.resume(),null!=n){for(var e,r=!1,i=n.defers,o=i.length,l=-1;++l<o;)(e=i[l])===t?i[l]=null:r=r||null!=e;!1===r&&n.resolve()}},await:function(t){return(new D).await(t)}}),count:0,constructor:function(){this.dequeue=this.dequeue.bind(this)},enqueue:function(){this.count++},dequeue:function(){0==--this.count&&!0===this.isReady&&this.resolve()},await:function(t){return function t(n,e){if(!0===n.async)return e.enqueue(),void n.await(e.dequeue);var r=n.components;if(null==r)return;var i=r.length,o=-1;for(;++o<i;)t(r[o],e)}(t,this),0===this.count?this.resolve():this.isReady=!0,this}}),r={wrap:function(t){var n=t.slots&&t.slots.domInsert;if(null==n)return null;var e={domInsert:[n,null]};return t.slots.domInsert=function(){e.domInsert[1]=qt.call(arguments)},e},unwrap:function(t,n,e,r){if(null!=n)for(var i in n){var o=n[i];e&&(t.slots[i]=o[0]),r&&null!=o[1]&&vt.signal.emitIn(t,i,o[1])}}},st=function(t){null!=t.dispose&&t.dispose(),lt.removeCompo(t);var n=t.components;if(null!=n)for(var e=n.length;-1<--e;)st(n[e]);t.parent=null,t.model=null,t.components=null,t.disposed=!0},ut=function(t){var n=t.parent;null!=n&&null!=(n=n.components)&&!1===le(n,t)&&sn("<compo:remove> - i`m not in parents collection",t)},at=function(t){var n,e;null==t.nodes?t.nodes=Z(t):null!=(n=t.meta.template)&&"replace"!==n&&null!=(e=Z(t))&&("merge"===n?t.nodes=Ke(e,t.nodes,t):"join"===n?t.nodes=[e,t.nodes]:un("Invalid meta.nodes behaviour",n))},ct=function(t,n){var e;null==t.dispose?t.dispose=n:(e=t.dispose,t.dispose=function(){n.call(this),e.call(this)})},ft=function(n,t,e){var r=nn(n,t);if(Xt(r))return void en(n,t,function(){var t=qt.call(arguments);e.apply(n,t),r.apply(n,t)});if(null!=r)throw Error("Cann`t attach "+t+" to not a Function");en(n,t,e)},pt=function(t){if(t.$)t.$.remove();else{var n=t.elements;if(n)for(var e=-1,r=n.length;++e<r;)n[e].parentNode&&n[e].parentNode.removeChild(n[e]);else{var i=t.components;if(i)for(e=-1,r=i.length;++e<r;)pt(i[e])}}},It=function(t){var n=t.$||t.elements;if(null!=n&&0!==n.length)for(var e=n[0],r=t.parent,r=t.parent;null!=r;r=r.parent){var i=r.$||r.elements;if(null!=i){var o=oe(i,e);if(-1===o)break;if(i.splice(o,1),1<n.length)for(var l=1,s=o;s<i.length;s++)i[s]===n[l]&&(i.splice(s,1),s--,l++)}}},ht=function(t,n,e){var r=xt.pause(n,e);t.then(r,function(t){dt(n,t),_e(t,n),r()})},dt=function(t,n){var e="[%] Failed.".replace("%",t.compoName||t.tagName);n&&(n=n.message||n.statusText||String(n))&&(e+=" "+n),t.nodes=Ee(e),t.renderEnd=t.render=t.renderStart=null},L={backspace:8,tab:9,return:13,enter:13,shift:16,ctrl:17,control:17,alt:18,option:18,fn:255,pause:19,capslock:20,esc:27,escape:27,space:32,pageup:33,pagedown:34,end:35,home:36,start:36,left:37,up:38,right:39,down:40,insert:45,ins:45,del:46,numlock:144,scroll:145,f1:112,f2:113,f3:114,f4:115,f5:116,f6:117,f7:118,f8:119,f9:120,f10:121,f11:122,f12:123,";":186,"=":187,"*":106,"+":107,plus:107,"-":109,minus:109,".":190,"/":191,",":188,"`":192,"[":219,"\\":220,"]":221,"'":222},a={16:"shiftKey",17:"ctrlKey",18:"altKey"},(c=function(t){this.set=t}).parse=function(t){for(var n=t.split(","),e=[],r=n.length,i=0;i<r;i++)e[i]=function(t){for(var n,e,r=t.split("+"),i=r.length,o=0,l=[];o<i;o++){if(n=r[o].trim(),void 0===(e=L[n])){if(1!==n.length)throw Error("Unexpected sequence. Neither a predefined key, nor a char: "+n);e=n.toUpperCase().charCodeAt(0)}l[o]=e}return{last:l[i-1],keys:l.sort()}}(n[i]);return e},c.create=function(t,n,e,r){var t=c.parse(t),i=d.create(t);return(i=null==i?new B(t):i).init(n,e,r),i},c.prototype={type:null,ctx:null,set:null,fn:null,init:function(t,n,e){this.type=t,this.ctx=e,this.fn=n},tryCall:null},B=ln(c,{index:0,tryCall:function(t,n,e){n=this.check_(n,e);return 1===n&&(this.index=0,this.fn.call(this.ctx,t)),n},fail_:function(){return this.index=0,2},check_:function(t,n){var e=this.set[this.index],r=e.keys,e=e.last,i=t.length;if(i<r.length)return 3;if(i>r.length)return this.fail_();if(e!==n)return this.fail_();for(;-1<--i;)if(r[i]!==t[i])return this.fail_();return this.index<this.set.length-1?(this.index++,4):(this.index=0,1)}}),(d=ln(c,{constructor:function(t,n,e){this.key=n,this.mods=e},tryCall:function(t,n,e){if(t.type!==this.type||e!==this.key)return 2;for(var r in this.mods)if(t[r]!==this.mods[r])return 2;return this.fn.call(this.ctx,t),1}})).create=function(t){if(1!==t.length)return null;for(var n,e=t[0].keys,r=e.length,i={shiftKey:!1,ctrlKey:!1,altKey:!1};-1<--r;)if(!1===a.hasOwnProperty(e[r])){if(null!=n)return null;n=e[r]}else i[a[e[r]]]=!0;return new d(t,n,i)},v=function(t,n,e){t.addEventListener(n,e,!1)},m=function(t){t=t.keyCode||t.which;return 96<=t&&t<=105?t-48:t},U=function(t,n){return!t.ctrlKey&&!t.altKey&&g(t.target)},g=function(t){var n=t.tagName;return"TEXTAREA"===n||"INPUT"===n&&-1===H.indexOf(" "+t.type+" ")},H=" button submit checkbox file hidden image radio range reset ",(y=function(){this.keys=[],this.combs=[]}).prototype={keys:null,combs:null,attach:function(t){this.combs.push(t)},off:function(t){for(var n=this.combs.length,e=0;e<n;e++)if(this.combs[e].fn===t)return this.combs.splice(e,1),!0;return!1},handle:function(t,n,e){0!==this.combs.length&&(this.filter_(e,n)?"keyup"===t&&0<this.keys.length&&this.remove_(n):"keydown"===t?this.add_(n)&&this.emit_(t,e,n):"keyup"===t&&(this.emit_(t,e,n),this.remove_(n)))},handleEvent:function(t){var n=m(t),e=t.type;this.handle(e,n,t)},reset:function(){this.keys.length=0},add_:function(t){for(var n,e=this.keys.length,r=0;r<e;r++){if((n=this.keys[r])===t)return!1;if(t<n)return this.keys.splice(r,0,t),!0}return this.keys.push(t),!0},remove_:function(t){for(var n=this.keys.length;-1<--n;)if(this.keys[n]===t)return void this.keys.splice(n,1)},emit_:function(t,n,e){for(var r,i=this.combs,o=i.length,l=0;l<o;l++)(r=i[l]).type!==t||1!==(r=r.tryCall(n,this.keys,e))&&4!==r||n.preventDefault()},filter_:function(t,n){return U(t)}},b={on:function(t,n,e){null==x&&(x=new y,v(window,"keydown",b),v(window,"keyup",b),v(window,"focus",b.reset));t=c.create(t,"keydown",n,e);x.attach(t)},off:function(t){x.off(t)},handleEvent:function(t){x.handle(t.type,m(t),t)},reset:function(){x.reset()}},u={supports:function(t,n){if(null==n)return!1;switch(t){case"press":case"keypress":case"keydown":case"keyup":case"hotkey":case"shortcut":return!0}return!1},on:function(t,n,e,r){var i=c.create(e,n="keypress"!==n&&"press"!==n?n:"keydown",r);i instanceof d?v(t,n,function(t){var n=m(t);1===i.tryCall(t,null,n)&&t.preventDefault()}):(e=new y,v(t,"keydown",e),v(t,"keyup",e),e.attach(i))},hotkeys:function(t,n){var e,r;for(r in n)e=n[r],b.on(r,e,t);ct(t,function(){for(var t in n)b.off(n[t])})},attach:function(t,n,e,r,i){if(g(t))this.on(t,n,e,r);else{for(var o=i;o&&null==o.slots;)o=o.parent;null==o?un("Slot-component not found:",e):(t=null==(t=o.hotkeys)?o.hotkeys={}:t)[e]=r}}},function(){var f=this&&this.__spreadArray||function(t,n,e){if(e||2===arguments.length)for(var r,i=0,o=n.length;i<o;i++)!r&&i in n||((r=r||Array.prototype.slice.call(n,0,i))[i]=n[i]);return t.concat(r||Array.prototype.slice.call(n))};wt=function(t,n,e,r,i){if(null==t)return!1;var o=!1,l=r,r=null!=t.slots&&t.slots[n];if("function"==typeof(r="string"==typeof r?t[r]:r)){o=!0;if(!0!==(null==(s=t.slots.__disabled)?void 0:s[n])){var s=null==l?r.call(t,e):r.apply(t,f([e],l,!0));if(!1===s)return!0;Jt(s)&&(l=s)}}if(-1===i&&null!=t.parent)return wt(t.parent,n,e,l,i)||o;if(1===i&&null!=t.components)for(var u=t.components,a=u.length,c=-1;++c<a;)o=wt(u[c],n,e,l,i)||o;return o},_t=function(t,n,e,r){if(null==t)return!1;var i=t.slots;if(null!=i&&null!=i[n]&&("string"==typeof i[n]&&(i[n]=t[i[n]]),"function"==typeof i[n])){if(!0!==r)return!0;if(null==i.__disabled||!0!==i.__disabled[n])return!0}if(-1===e&&null!=t.parent)return _t(t.parent,n,e);if(1===e&&null!=t.components)for(var o=0,l=t.components.length;o<l;o++)if(_t(t.components[o],n,e))return!0;return!1}}(),kt=function(t,n,e){for(var r=t,i=t;null!=(r=r.parent);)$(r,n,e),null!=r.$&&0!==r.$.length&&(i=r);!function t(n,e,r){$(n,e,r);var i=n.components;if(null!=i)for(var o=i.length,l=0;l<o;l++)t(i[l],e,r)}(t,n,e),tt(i,n,e)},Nt=function(t,n,e){$(t,n,e),!e&&(_t(t,n,-1,!0)||_t(t,n,1,!0))||tt(t,n,e)},Rt=function(t,n,e){null==t.slots&&(t.slots={});for(var r=new W(n,e),i=0;i<r.slots.length;i++){var o=r.slots[i].name;ft(t,"slots.".concat(o),r.signalDelegate(o))}return r},t.prototype.signalDelegate=function(t){var n=this;return function(){n.call(t)}},t.prototype.call=function(t){var n=this.findSlot(t);if("^"!==n.action)return this.flags[t]=1,void(cn(this.expression,this.flags)&&this.cb());for(var e=n;null!=(e=this.slots[e.index-1])&&"^"===e.action;);e&&(this.flags[e.name]=0)},t.prototype.findSlot=function(t){for(var n=0;n<this.slots.length;n++){var e=this.slots[n];if(e.name===t)return e}return null},W=t,Ft="ontouchstart"in Kt,At=function(t,n,e,r){t.addEventListener(n,e,_(r))},Pt=function(t,n,e,r){t.removeEventListener(n,e,_(r))},e=!(Dt=function(t,n){n=new CustomEvent(n,{cancelable:!0,bubbles:!0});t.dispatchEvent(n)}),null!=Kt.document&&Wt.createElement("div").addEventListener("click",gn,{get capture(){return!(e=!0)}}),w=!!e&&{passive:!0,capture:!1},_=function(t){return null==t?w:"boolean"==typeof t?!1===t?w:!e||{passive:!0,capture:!0}:!1===e?Boolean(t.capture):t},V={mousemove:"touchmove",mousedown:"touchstart",mouseup:"touchend"},(Lt=function(t,n,e,r){this.el=t,this.fn=e,this.dismiss=0,At(t,n,this,r),At(t,V[n],this,r)}).prototype={handleEvent:function(t){switch(t.type){case"touchstart":case"touchmove":case"touchend":this.dismiss++,this.fn(t);break;case"mousedown":case"mousemove":case"mouseup":--this.dismiss<0&&(this.dismiss=0,this.fn(t))}}},k=null,(Bt=function(t,n,e){this.state=0,this.el=t,this.fn=n,this.startX=0,this.startY=0,this.tStart=0,this.tEnd=0,this.dismiss=0,At(t,"touchstart",this,e),At(t,"touchend",this,e),At(t,"click",this,e)}).prototype={handleEvent:function(t){var n=t.type;switch(n){case"touchmove":case"touchstart":case"touchend":k=t.timeStamp,this[n](t);break;case"touchcancel":this.reset();break;case"click":this.click(t)}},touchstart:function(t){At(Wt.body,"touchmove",this);var n=t.touches[0];this.state=1,this.tStart=t.timeStamp,this.startX=n.clientX,this.startY=n.clientY},touchend:function(t){if(this.tEnd=t.timeStamp,1===this.state)return this.dismiss++,this.tEnd-this.tStart<=300?void this.call(t):void Dt(this.el,"taphold");this.reset()},click:function(t){if(null!=k&&k-t.timeStamp<500)return;if(!(-1<--this.dismiss)){if(0!==this.tEnd)if(t.timeStamp-this.tEnd<400)return;this.dismiss=0,this.call(t)}},touchmove:function(t){var t=t.touches[0],n=t.clientX-this.startX;n<0&&(n*=-1),10<n?this.reset():((n=t.clientY-this.startY)<0&&(n*=-1),10<n&&this.reset())},reset:function(){this.state=0,Pt(Wt.body,"touchmove",this)},call:function(t){this.reset(),this.fn(t)}},St={supports:function(t){if(!1===Ft)return!1;switch(t){case"click":case"mousedown":case"mouseup":case"mousemove":return!0}return!1},on:function(t,n,e,r){return"click"===n?new Bt(t,e,r):new Lt(t,n,e,r)}},Ct=function(t,n,e,r,i){var o=r?{capture:-1!==r.indexOf("capture"),passive:-1===r.indexOf("nopassive")}:void 0;St.supports(n)?St.on(t,n,e,o):u.supports(n,r)?u.attach(t,n,r,e,i):null!=hn&&"touchmove"!==n&&"touchstart"!==n&&"touchend"!==n&&"wheel"!==n&&"scroll"!==n?hn(t).on(n,e):At(t,n,e,o)},Et=function(t){if(t.hasAttribute("x-compo-id")){var n=t.getAttribute("x-compo-id"),n=lt.getByID(n);if(null!=n){if(null==n.$||1===n.$.length)return st(n),void ut(n);var e=fe.call(n.$,t);-1!==e&&ce.call(n.$,e,1)}}Ot(t)},Ot=function(t){for(var n=t.firstChild;null!=n;)1===n.nodeType&&Et(n),n=n.nextSibling},nt("signal"),R("change"),R("click"),R("tap","click"),R("keypress"),R("keydown"),R("keyup"),R("mousedown"),R("mouseup"),R("press","keydown"),R("shortcut","keydown"),G=/^\s*(([\w\+\-_]+)(\s*\(\s*(\w+)\s*\))?\s*:)?\s*(\w+)(\s*\(([^)]+)\)\s*)?\s*$/,vt={signal:{toggle:kt,emitOut:function(t,n,e,r){wt(t,n,e,r,-1)||sn("Signal",n,"was not captured")},emitIn:function(t,n,e,r){wt(t,n,e,r,1)},enable:function(t,n){kt(t,n,!0)},disable:function(t,n){kt(t,n,!1)},_trigger:function(t,n,e,r){}},slot:{toggle:Nt,enable:function(t,n){Nt(t,n,!0)},disable:function(t,n){Nt(t,n,!1)},invoke:function(t,n,e,r){var i=t.slots;return null==i||"function"!=typeof i[n]?(un("Slot not found",n,t),null):null==r?i[n].call(t,e):i[n].apply(t,[e].concat(r))},attach:Rt}},et.prototype.tick=function(t,n){null==this.startedAt&&(this.startedAt=t);var t=t-this.startedAt,e=this.timing(t,this.start,this.diff,this.duration);t>=this.duration&&(this.animating=!1,e=this.end),n.attr[this.key]=e,this.prop&&(n[this.prop]=e)},K=et,q=ln({animating:!(E={linear:function(t,n,e,r){return e*t/r+n},linearEase:function(t,n,e,r){return e*t/r+n},easeInQuad:function(t,n,e,r){return e*(t/=r)*t+n},easeOutQuad:function(t,n,e,r){return-e*(t/=r)*(t-2)+n},easeInOutQuad:function(t,n,e,r){return(t/=r/2)<1?e/2*t*t+n:-e/2*(--t*(t-2)-1)+n},easeInCubic:function(t,n,e,r){return e*(t/=r)*t*t+n},easeOutCubic:function(t,n,e,r){return e*((t=t/r-1)*t*t+1)+n},easeInOutCubic:function(t,n,e,r){return(t/=r/2)<1?e/2*t*t*t+n:e/2*((t-=2)*t*t+2)+n},easeInQuart:function(t,n,e,r){return e*(t/=r)*t*t*t+n},easeOutQuart:function(t,n,e,r){return-e*((t=t/r-1)*t*t*t-1)+n},easeInOutQuart:function(t,n,e,r){return(t/=r/2)<1?e/2*t*t*t*t+n:-e/2*((t-=2)*t*t*t-2)+n},easeInQuint:function(t,n,e,r){return e*(t/=r)*t*t*t*t+n},easeOutQuint:function(t,n,e,r){return e*((t=t/r-1)*t*t*t*t+1)+n},easeInOutQuint:function(t,n,e,r){return(t/=r/2)<1?e/2*t*t*t*t*t+n:e/2*((t-=2)*t*t*t*t+2)+n},easeInSine:function(t,n,e,r){return-e*Math.cos(t/r*(Math.PI/2))+e+n},easeOutSine:function(t,n,e,r){return e*Math.sin(t/r*(Math.PI/2))+n},easeInOutSine:function(t,n,e,r){return-e/2*(Math.cos(Math.PI*t/r)-1)+n},easeInExpo:function(t,n,e,r){return 0==t?n:e*Math.pow(2,10*(t/r-1))+n},easeOutExpo:function(t,n,e,r){return t==r?n+e:e*(1-Math.pow(2,-10*t/r))+n},easeInOutExpo:function(t,n,e,r){return 0==t?n:t==r?n+e:(t/=r/2)<1?e/2*Math.pow(2,10*(t-1))+n:e/2*(2-Math.pow(2,-10*--t))+n},easeInCirc:function(t,n,e,r){return-e*(Math.sqrt(1-(t/=r)*t)-1)+n},easeOutCirc:function(t,n,e,r){return e*Math.sqrt(1-(t=t/r-1)*t)+n},easeInOutCirc:function(t,n,e,r){return(t/=r/2)<1?-e/2*(Math.sqrt(1-t*t)-1)+n:e/2*(Math.sqrt(1-(t-=2)*t)+1)+n},easeInElastic:function(t,n,e,r){var i=1.70158,o=0,l=e;return 0==t?n:1==(t/=r)?n+e:(o=o||.3*r,i=l<Math.abs(e)?(l=e,o/4):o/(2*Math.PI)*Math.asin(e/l),-(l*Math.pow(2,10*--t)*Math.sin((t*r-i)*(2*Math.PI)/o))+n)},easeOutElastic:function(t,n,e,r){var i=1.70158,o=0,l=e;return 0==t?n:1==(t/=r)?n+e:(o=o||.3*r,i=l<Math.abs(e)?(l=e,o/4):o/(2*Math.PI)*Math.asin(e/l),l*Math.pow(2,-10*t)*Math.sin((t*r-i)*(2*Math.PI)/o)+e+n)},easeInOutElastic:function(t,n,e,r){var i=1.70158,o=0,l=e;return 0==t?n:2==(t/=r/2)?n+e:(o=o||r*(.3*1.5),i=l<Math.abs(e)?(l=e,o/4):o/(2*Math.PI)*Math.asin(e/l),t<1?l*Math.pow(2,10*--t)*Math.sin((t*r-i)*(2*Math.PI)/o)*-.5+n:l*Math.pow(2,-10*--t)*Math.sin((t*r-i)*(2*Math.PI)/o)*.5+e+n)},easeInBack:function(t,n,e,r,i){return e*(t/=r)*t*(((i=null==i?1.70158:i)+1)*t-i)+n},easeOutBack:function(t,n,e,r,i){return e*((t=t/r-1)*t*(((i=null==i?1.70158:i)+1)*t+i)+1)+n},easeInOutBack:function(t,n,e,r,i){return null==i&&(i=1.70158),(t/=r/2)<1?e/2*(t*t*((1+(i*=1.525))*t-i))+n:e/2*((t-=2)*t*((1+(i*=1.525))*t+i)+2)+n},easeInBounce:function(t,n,e,r){return e-E.easeOutBounce(r-t,0,e,r)+n},easeOutBounce:function(t,n,e,r){return(t/=r)<1/2.75?e*(7.5625*t*t)+n:t<2/2.75?e*(7.5625*(t-=1.5/2.75)*t+.75)+n:t<2.5/2.75?e*(7.5625*(t-=2.25/2.75)*t+.9375)+n:e*(7.5625*(t-=2.625/2.75)*t+.984375)+n},easeInOutBounce:function(t,n,e,r){return t<r/2?.5*E.easeInBounce(2*t,0,e,r)+n:.5*E.easeOutBounce(2*t-r,0,e,r)+.5*e+n}}),frame:null,constructor:function(t){this.parent=t,this.tweens={},this.tick=this.tick.bind(this),ct(t,this.dispose.bind(this))},start:function(t,n,e,r,i){this.tweens[t]=new K(t,n,e,r,i),this.process()},process:function(){this.animating||(this.animation=!0,this.frame=N.call(null,this.tick))},dispose:function(){C.call(null,this.frame)},tick:function(t){var n,e=!1;for(n in this.tweens){var r=this.tweens[n];null!=r&&(r.tick(t,this.parent),!1===r.animating?this.tweens[n]=null:e=!0)}this.parent.onEnterFrame&&this.parent.onEnterFrame(),e?this.frame=N.call(null,this.tick):this.animating=!1}}),N=Kt.requestAnimationFrame,C=Kt.cancelAnimationFrame,z=function(t,n,e,r,i){var o=t.attr[n+"-transition"];if(null==(o=null==o&&Yt(i)?i.transition:o))return t.attr[n]=r,null!=e&&(t[e]=r),void(null!=(i=t).onEnterFrame&&(null!=i.__frame&&C.call(null,i.__frame),i.__frame=N.call(null,i.onEnterFrame)));i=t.__tweens,null==i&&(i=t.__tweens=new q(t)),t=t[e];i.start(n,e,t,r,o)},O=function(t){return null!=t&&"function"==typeof t.then&&(Xt(t.isBusy)?t.isBusy():Xt(t.state)?"pending"===t.state():t instanceof X||(sn("Class, jQuery or native promise expected"),!1))},X=Kt.Promise,A=function(t,n,e){if(null==t&&un("<compo>selector is undefined",n),"object"==typeof t)return t;var r,i,o;if(null==r)switch(t[0]){case"#":r="id",t=t.substring(1),i="attr";break;case".":r="class",o=t.substring(1),t=function(t){return function t(n,e,r){if("string"!=typeof n)return!1;null==r&&(r=0);r=n.indexOf(e,r);if(-1===r)return!1;if(0<r&&32<n.charCodeAt(r-1))return t(n,e,r+1);var i=n.length,o=e.length;if(r<i-o&&32<n.charCodeAt(r+o))return t(n,e,r+1);return!0}(t,o)},i="attr";break;case"[":var l=/(\w+)\s*=([^\]]+)/.exec(t);if(null==l)throw Error("Invalid attributes selector: "+t);r=l[1],t=l[2].trim(),i="attr";break;default:r=n===an.SET?"tagName":"compoName"}return{key:r,prop:i,selector:t,nextKey:"up"===e?"parent":n===an.SET?"nodes":"components"}},S=function(t,n,e){if(null==t)return!1;Zt(n)&&(null==e&&(e=an[t.compoName?"CONTROLLER":"SET"]),n=A(n,e));e=n.prop?t[n.prop]:t;return null!=e&&(Xt(n.selector)?n.selector(e[n.key]):"string"!=typeof n.selector&&null!=n.selector.test?n.selector.test(e[n.key]):e[n.key]==n.selector)},T=function(t,n){if(null==t)return null;if(Qt(t)){for(var e=t.length,r=-1;++r<e;){var i=T(t[r],n);if(null!=i)return i}return null}return S(t,n)?t:null==(t=t[n.nextKey])?null:T(t,n)},Y=function(t,n){if(null==t)return null;var e=t[n.nextKey];if(null==e)return null;if(Qt(e)){for(var r=e.length,i=-1,o=[];++i<r;)S(e[i],n)&&o.push(e[i]);return o}},Q=function(t,n){if(null==t)return null;var e=t[n.nextKey];if(null==e)return null;if(Qt(e)){for(var r=e.length,i=-1;++i<r;)if(S(e[i],n))return e[i];return null}},j=function(t,n,e){if(null==e&&(e=[]),Qt(t)){for(var r=t.length,i=0;i<r;i++)j(t[i],n,e);return e}return S(t,n)&&e.push(t),null==(t=t[n.nextKey])?e:j(t,n,e)},mt=function(t,n){return T(t,A(n,an.CONTROLLER,"down"))},gt=function(t,n){return j(t,A(n,an.CONTROLLER,"down"))},yt=function(t,n){return T(t,A(n,an.CONTROLLER,"up"))},Mt=function(t,n){return Y(t,A(n,an.CONTROLLER))},$t=function(t,n){return Q(t,A(n,an.CONTROLLER))},Ut=function(t,n){return t.filter(n).add(t.find(n))},Ht=function(t,e,r,i){return null==r?t.on(e,i):u.supports(e,r)?t.each(function(t,n){u.on(n,e,r,i)}):t.on(e,r,i).filter(r).on(e,i)},I={on:function(t,n,e){null==e&&(e=t.$);for(var r,i=n instanceof Array,o=i?n.length:1,l=0;i?l<o:l<1;l++)if((r=i?n[l]:n)instanceof Array)null!=M&&(r[0]=M(r[0])),e.on.apply(e,r);else for(var s in r){var u,a,c="string"==typeof r[s]?t[r[s]]:r[s],f=s.indexOf(":");-1!==f?(u=s.substring(0,f),a=s.substring(f+1).trim()):u=s,null!=M&&(u=M(u)),Ht(e,u,a,mn(c,t))}},setEventDecorator:function(t){M=t}},M=null,(jt=function(){var c,t,n;function e(t,n){Et(n)}function r(t,n){Ot(n)}null!=hn&&null!=hn.fn&&(hn.fn.compo=function(t){if(0===this.length)return null;var n=lt.resolveCompo(this[0],!0);return null==t?n:T(n,A(t,an.CONTROLLER,"up"))},hn.fn.model=function(t){var n=this.compo(t);if(null==n)return null;for(var e=n.model;null==e&&n.parent;)e=(n=n.parent).model;return e},c=["append","prepend","before","after"],["appendMask","prependMask","beforeMask","afterMask"].forEach(function(u,a){hn.fn[u]=function(t,n,e,r){if(0===this.length)return this;this.length;for(var i=!1,o=(null==(e=null==e?(a<2?this:this.parent()).compo():e)&&(e={},i=!0),null==e.components&&(e.components=[]),e.components),l=o.length,t=ze(t,n,r,null,e),n=this[c[a]](t),s=o.length;l<s;l++)vt.signal.emitIn(o[l],"domInsert");return i&&0!==s&&(sn("$.",u,"- parent controller was not found in Elements DOM.","This can lead to memory leaks."),sn("Specify the controller directly, via $.",u,"(template[, model, controller, ctx])")),n}}),t=hn.fn.remove,n=hn.fn.empty,hn.fn.removeAndDispose=function(){return this.each(e),t.call(this)},hn.fn.emptyAndDispose=function(){return this.each(r),n.call(this)})})(),J=function(){if(void 0===Wt||null==Wt)return!1;if("createTouch"in Wt)return!0;try{return!!Wt.createEvent("TouchEvent").initTouchEvent}catch(t){return!1}}(),Vt={touch:function(t){return!1===J?t:"click"===t?"touchend":"mousedown"===t?"touchstart":"mouseup"===t?"touchend":"mousemove"===t?"touchmove":t}},Tt={selectors:{$:function(t,n){return Ut(t.$,n)},compo:function(t,n){return mt(t,n)}},setDOMLibrary:function(t){hn!==t&&(Gt(t),jt())},getDOMLibrary:function(){return hn},eventDecorator:function(t){if("function"!=typeof t)return"string"==typeof t?(console.error("EventDecorators are not used. Touch&Mouse support is already integrated"),void I.setEventDecorator(Vt[t])):void("boolean"==typeof t&&!1===t&&I.setEventDecorator(null));I.setEventDecorator(t)}},bt={select:function(t,n){for(var e in n){var r=n[e],i=null,o=null;if(r instanceof Array&&(console.error("obsolete"),o=r[0],i=r.splice(1)),"string"==typeof r&&(o=r),null==r||null==o)return un("Unknown component child",e,n[e]),void sn("Is this object shared within multiple compo classes? Define it in constructor!");var r=o.indexOf(":"),l=Tt.selectors[o.substring(0,r)];if(null==l){for(var s=t.$,u=void 0,a=0;a<s.length;a++){var c=s[a];if(null!=(u=c.querySelector(o)))break;if(c.matches(o)){u=c;break}}t.compos[e]=u}else o=o.substring(++r).trim(),t.compos[e]=l(t,o);r=t.compos[e];null!=i&&(null!=r.$&&(r=r.$),I.on(t,i,r))}},selectSelf:function(t,n){var e=n.compos;if(e)for(var r in e)t[r]=Tt.selectors.compo(t,e[r]);var i=n.queries;if(i)for(var r in i)t[r]=Tt.selectors.$(t,i[r]);var o=n.elements;if(o)for(var r in o){var l=o[r],s=t.$.find(l);0<(null==s?void 0:s.length)?t[r]=s[0]:(s=t.$.filter(l),t[r]=null==s?void 0:s[0])}},compos:function(t,n){return Tt.selectors.compo(t,n)},queries:function(t,n){return Tt.selectors.$(t,n)},elements:function(t,n){var e=t.$.find(n);return!(0<(null==e?void 0:e.length))&&null==(e=t.$.filter(n))?void 0:e[0]}},fn={type:an.CONTROLLER,__constructed:!1,__resource:null,__frame:null,__tweens:null,ID:null,$:null,tagName:null,compoName:null,parent:null,node:null,nodes:null,components:null,expression:null,attr:null,model:null,scope:null,slots:null,pipes:null,compos:null,events:null,hotkeys:null,async:!1,await:null,resume:null,disposed:!1,meta:null,getAttribute:function(t){var n=null==(n=this.meta.attributes)?void 0:n[t];return null==n?this.attr[t]:this[rt(t,n)]},setAttribute:function(t,n){var e,r=null,i=null==(i=this.meta.attributes)?void 0:i[t];null!=i?r=rt(t,i):null!=(i=null==(e=this.meta.properties)?void 0:e[t])&&(r=t),z(this,t,r,n,i),this.onAttributeSet&&this.onAttributeSet(t,n)},onAttributeSet:null,onRenderStart:null,onRenderStartClient:null,onRenderEnd:null,onRenderEndServer:null,onEnterFrame:null,render:null,renderStart:function(t,n,e){at(this),Xt(this.onRenderStart)&&void 0!==(t=this.onRenderStart(t,n,e))&&O(t)&&ht(t,this,n)},renderStartClient:function(t,n,e){Xt(this.onRenderStartClient)&&void 0!==(t=this.onRenderStartClient(t,n,e))&&O(t)&&ht(t,this,n)},renderEnd:function(t,n,e,r){var i;lt.create(this),this.$=hn(t),null!=this.events&&I.on(this,this.events),null!=this.compos&&bt.select(this,this.compos),null!=(null==(i=this.meta)?void 0:i.refs)&&bt.selectSelf(this,this.meta.refs),null!=this.hotkeys&&u.hotkeys(this,this.hotkeys),Xt(this.onRenderEnd)&&this.onRenderEnd(t,n,e,r),Xt(this.onEnterFrame)&&(this.onEnterFrame=this.onEnterFrame.bind(this),this.onEnterFrame())},appendTo:function(t){return this.$.appendTo(t),this.emitIn("domInsert"),this},append:function(t,n,e){var r;if(null==this.$)return i=Zt(t)?dn(t):t,r=this,e&&null==(r=T(this,A(e,an.CONTROLLER,"down")))?un("Compo::append: Container not found"):r.nodes=[r.nodes,i],this;var i=ze(t,n,null,null,this);return(r=e?this.$.find(e):this.$).append(i),this.emitIn("domInsert"),this},find:function(t){return mt(this,t)},findAll:function(t){return gt(this,t)},closest:function(t){return yt(this,t)},on:function(){var t=qt.call(arguments);return arguments.length<3?un("Invalid Arguments Exception @use .on(type,selector,fn)"):(null!=this.$&&I.on(this,[t]),null==this.events?this.events=[t]:Qt(this.events)?this.events.push(t):this.events=[t,this.events]),this},remove:function(){return It(this),pt(this),ut(this),st(this),this.$=null,this},slotState:function(t,n){return vt.slot.toggle(this,t,n),this},signalState:function(t,n){return vt.signal.toggle(this,t,n),this},emitOut:function(t,n,e,r,i){return vt.signal.emitOut(this,t,this,[n,e,r,i]),this},emitIn:function(t,n,e,r,i){for(var o=[],l=5;l<arguments.length;l++)o[l-5]=arguments[l];return vt.signal.emitIn(this,t,this,[n,e,r,i]),this},$scope:function(t){return cn("$scope?."+t,null,null,this)},$eval:function(t,n,e){return cn(t,n||this.model,e,this)},attach:function(t,n){ft(this,t,n)},serializeState:function(){if(this.scope)return{scope:this.scope}},deserializeState:function(t){null!=t&&null!=t.scope&&(this.scope=rn(this.scope,t.scope))}}}(),!function(){var r,B,e,o,l,s,a,c,f,p,h,i=(!function(){var f={};function o(t){for(var n in t.pipes){o=i=r=e=void 0;for(var e=n,r=t,i=f[e],o=i.length;-1<--o;)i[o]===r&&i.splice(o,1)}}function t(t){var n,e,r=t.pipes;if(null==r)un("Controller has no pipes",t);else{for(var i in r)i=i,null==(n=t).pipes[i]?un("Controller has no pipes to be added to collection",i,n):(null==f[i]&&(f[i]=[]),f[i].push(n));ct(t,(e=t,function(){o(e),e=null}))}}Se("x-pipe-signal","client",function(t,n,e,r,i,o){for(var l=n.split(";"),s=l.length,u=-1;++u<s;)if(""!==(a=l[u].trim())){var a,c=a.indexOf(":"),f=a.substring(0,c),c=a.substring(c+1).trim(),p=c.indexOf(".");if(-1===p)return void un('Pipe-slot is invalid: {0} Usage e.g. "click: pipeName.pipeSignal"',a);a=c.substring(0,p),c=c.substring(++p),f||un("Pipe-slot is invalid. Event type is not set",n),Ct(i,f,function(n,e){return function(t){new h(n).emit(e,t)}}(a,c))}}),n.prototype.emit=function(t,n,e,r){var i=f[this.name],o=this.name,l=qt.call(arguments,1);if(null==i)sn("Pipe.emit: No signals were bound to:",o);else{for(var s=i.length,u=!1;-1!=--s;){var a=i[s],c=a.pipes[o];null!=c&&(null!=(c=c[t])&&(c.apply(a,l),u=!0))}!1===u&&sn("Pipe `%s` has not slots for `%s`",o,t)}};var h=n;function n(t){this.name=t}function e(t){return new h(t)}d={addController:e.addController=t,removeController:e.removeController=o,pipe:e},r=function(t){for(var n in t.attr)t.attr[n]=m(t.attr[n]);var e=t.slots;for(n in e)"string"==typeof e[n]&&(e[n]=t[e[n]]);it(t),ot(t)},B=function(){!0!==this.__constructed&&(this.__constructed=!0,null!=this.compos&&(this.compos=on(this.compos)),null!=this.pipes&&d.addController(this),null!=this.attr&&(this.attr=on(this.attr)),null!=this.scope&&(this.scope=on(this.scope)))}}(),!function(){!function(){function r(t,n,e){null!=t&&null!=e&&t.insertBefore(e,n)}function e(t,n,e){r(t,null!=n?n.nextSibling:null,e)}function l(t,n,e){if(null==t)return e||t;for(var r=t.length,i=-1;++i<r;)n.call(e||t,t[i],i);return e||t}function t(e,r,i,o){return l(r,function(t,n){e=i.call(o||r,e,r[n],n)}),e}function i(t,n,e,r){return l(t,function(t){n.call(t,e,r,!1)})}function o(t,n){t.className+=" "+n}function s(t,n){t.className=(" "+t.className+" ").replace(" "+n+" "," ")}function u(t,n){if(null==n)return r=t,(e=a.createEvent("Event")).initEvent(r,!0,!0),e;var e,r=a.createEvent("CustomEvent");return r.initCustomEvent(t,!0,!0,n),r}var a,c,n,f,p,h,d,v,m,g,y,b,x,w,_,k,N;a=pe,me||(C=function(t){return this instanceof C==!1?new C(t):("string"==typeof t&&(t=a.querySelectorAll(t)),this.add(t))},null==hn&&Gt(C),c=C.fn={constructor:C,length:0,add:function(t){if(null==t)return this;if(!0===Qt(t))return l(t,this.add,this);var n=t.nodeType;return 11===n?l(t.childNodes,this.add,this):null==n?"number"==typeof t.length?l(t,this.add,this):(sn("Uknown domlite object"),this):(this[this.length++]=t,this)},on:function(){return v.call(this,m,y,arguments)},off:function(){return v.call(this,g,b,arguments)},find:function(n){return l(this,function(t){this.add(p.call(t,n))},new C)},filter:function(e){return l(this,function(t,n){!0===h(t,e)&&this.add(t)},new C)},parent:function(){var t=this[0];return new C(t&&t.parentNode)},children:function(t){var n=l(this,function(t){this.add(t.childNodes)},new C);return null==t?n:n.filter(t)},closest:function(t){for(var n=this[0],e=new C;null!=n&&null!=n.parentNode;)if(n=n.parentNode,h(n,t))return e.add(n);return e},next:function(t){for(var n=this[0],e=new C;null!=n&&null!=n.nextElementSibling;){if(n=n.nextElementSibling,null==t)return e.add(n);if(h(n,t))return e.add(n)}return e},remove:function(){return l(this,function(t){t.parentNode.removeChild(t)})},text:function(n){return 0===arguments.length?t("",this,function(t,n){return t+n.textContent}):l(this,function(t){t.textContent=n})},html:function(n){return 0===arguments.length?t("",this,function(t,n){return t+n.innerHTML}):l(this,function(t){t.innerHTML=n})},val:function(t){return 0===arguments.length?0===this.length?null:this[0].value:(0!==this.length&&(this[0].value=t),this)},focus:function(){return l(this,function(t){t.focus&&t.focus()})},get:function(t){return this[t]},toArray:function(){return Array.from(this)}},l(["show","hide"],function(n){c[n]=function(){return l(this,function(t){t.style.display="hide"===n?"none":""})}}),n={append:function(t,n){e(t,t.lastChild,n)},prepend:function(t,n){r(t,t.firstChild,n)},after:function(t,n){e(t.parentNode,t,n)},before:function(t,n){r(t.parentNode,t,n)}},l(["append","prepend","before","after"],function(t){var r=n[t];c[t]=function(t){var e=Qt(t);return l(this,function(n){e?l(t,function(t){r(n,t)}):r(n,t)})}}),f=a.documentElement,p=f.querySelectorAll,d=f.webkitMatchesSelector||f.mozMatchesSelector||f.msMatchesSelector||f.oMatchesSelector||f.matchesSelector,h=function(t,n){return null!=t&&1===t.nodeType&&d.call(t,n)},v=function(t,n,e){var r,i=e.length;return 2===i&&(r=t),null!=(r=3===i?n:r)?l(this,function(t){r.apply(C(t),e)}):(un("`DomLite.on|off` - invalid arguments count"),this)},m=function(t,n){return i(this,x,t,n)},g=function(t,n){return i(this,w,t,n)},y=function(t,r,i){function n(t){var n=t.target,e=t.currentTarget;if(e!==n)for(;null!=n&&n!==e;){if(h(n,r))return void i(t);n=n.parentNode}}return(i._guards||(i._guards=[])).push(n),m.call(this,t,n)},b=function(n,t,e){return l(e._quards,function(t){g.call(this,n,t)},this)},x=f.addEventListener,w=f.removeEventListener,k=null!=f.classList,N=!0==k?function(t,n){return t.classList.contains(n)}:function(t,n){return-1!==(" "+t.className+" ").indexOf(" "+n+" ")},c.hasClass=function(n){return-1!==function(t,n,e){if(null==t)return-1;for(var r=t.length,i=-1;++i<r;)if(!0===n.call(e||t,t[i],i))return i;return-1}(this,function(t){return N(t,n)})},_={add:function(t,n){!1===N(t,n)&&o(t,n)},remove:function(t,n){!0===N(t,n)&&s(t,n)},toggle:function(t,n){(!0===N(t,n)?s:o)(t,n)}},l(["add","remove","toggle"],function(e){var r=!1==k?_[e]:function(t,n){t=t.classList;t[e].call(t,n)};c[e+"Class"]=function(n){return l(this,function(t){r(t,n)})}}),c.trigger=function(t,n){var e=u(t,n);return l(this,function(t){t.dispatchEvent(e)})},c.attr=function(n,e){return void 0===e?this[0]&&this[0].getAttribute(n):l(this,function(t){t.setAttribute(n,e)})},c.removeAttr=function(n){return l(this,function(t){t.removeAttribute(n)})},Object.setPrototypeOf?Object.setPrototypeOf(c,Array.prototype):c.__proto__&&(c.__proto__=Array.prototype),C.prototype=c,jt())}(),!function(){function s(r){var i=t,o=!1;return function(n,e){if(!0===o)i(r,n,e);else try{i(r,n,e),o=!0}catch(t){o=!0,(i=l)(r,n,e)}}}function t(t,n,e){return t.apply(n,e)}function l(t,n,e){t=new(t.bind.apply(t,[null].concat(e)));rn(n,t)}n=function(){try{return new Function("class c{}")(),!0}catch(t){return!1}}(),e=function(){try{return 1===new Function("x","return(function(...args){return args[0]}(x));return foo(x);")(1)}catch(t){return!1}}(),r=!1===n?function(e,r){function t(){for(var t=[],n=0;n<arguments.length;n++)t[n]=arguments[n];e.apply(this,r.apply(void 0,t))}return t.prototype=e.prototype,t}:e?new Function("Ctor","innerFn","\n            return class extends Ctor {\n                constructor (...args) {\n                    super(...innerFn(...args));\n                }\n            }\n        "):new Function("Ctor","innerFn","\n        return class extends Ctor {\n            constructor () {\n                var x = innerFn.apply(null, arguments);\n                super(x[0], x[1], x[2], x[3], x[4], x[5]);\n            }\n        };\n    "),y=r,V=function(t,n,e,r){if(null!=r)for(var i=0;i<r.length;i++)r[i]=s(r[i]);return o(t,n,e,r)},o=n?e?new Function("Base","beforeFn","afterFn","callCtors","\n            return class extends Base {\n                constructor (...args) {\n                    super(...args);\n                    if (beforeFn != null) {\n                        beforeFn.apply(this, args);\n                    }\n                    if (callCtors != null) {\n                        for (var i = callCtors.length - 1; i > -1; i--) {\n                            callCtors[i](this, args);\n                        }\n                    }\n                    if (afterFn != null) {\n                        afterFn.apply(this, args);\n                    }\n                }\n            }\n        "):new Function("Base","beforeFn","afterFn","callCtors","\n        return class extends Base {\n            constructor (a, b, c, d, e, f) {\n                super(a, b, c, d, e, f);\n                var args = Array.from(arguments);\n                if (beforeFn != null) {\n                    beforeFn.apply(this, args);\n                }\n                if (callCtors != null) {\n                    for (var i = callCtors.length - 1; i > -1; i--) {\n                        callCtors[i](this, args);\n                    }\n                }\n                if (afterFn != null) {\n                    afterFn.apply(this, args);\n                }\n            }\n        }\n    "):function(t,r,i,o){function n(){for(var t=[],n=0;n<arguments.length;n++)t[n]=arguments[n];if(l(this,t),null!=r&&r.apply(this,t),null!=o)for(var e=o.length-1;-1<e;e--)o[e](this,t);null!=i&&i.apply(this,t)}var l=s(t);return rn(n.prototype,t.prototype),n};var n,e,r,o,$=[],R=Object.getPrototypeOf;function F(t,n,e,r,i){var o=typeof r;if("function"==o){switch(n){case"renderStart":case"renderEnd":case"emitIn":case"emitOut":case"components":case"nodes":case"template":case"find":case"closest":case"on":case"remove":case"slotState":case"signalState":case"append":case"appendTo":return;case"serializeState":case"deserializeState":return void(r!==fn[n]&&(t[n]=r))}return"onRenderStart"===n||"onRenderEnd"===n?void(t[n]=a(e,r)):(i[n]=1,o)}if("object"!=o)return null;switch(n){case"slots":case"pipes":case"events":case"attr":return function t(n,e,r){if(null==n||null==e)return;for(var i in e){var o,l=e[i],s=n[i];null==s?n[i]=l:"pipes"===r?t(n[i],l,"pipe"):"function"==(s=typeof l)?(o=!1,o=(o="slots"!==r&&"events"!==r&&"pipe"!==r?o:!0)?a:P,n[i]=o(n[i],l)):"object"==s&&u(n[i],l)}}(e,r,n),null}return u(e,r),null}function u(t,n){var e,r,i;for(i in n)e=t[i],r=n[i],null==e?t[i]=r:x(e)&&x(r)&&u(e,r)}function P(n,e){return function(){this.super=e;var t=g(n,this,arguments);return this.super=null,t}}function a(e,r){return null==e?r:function(){var t=g(r,this,arguments),n=g(e,this,arguments);return void 0===n?t:n}}function D(t,n){var e=null==t?null:t.template||t.nodes;return null==e||null==n?e||n:Ke(n,e,t,{extending:!0})}function L(t){for(var n in t.attr)t.attr[n]=m(t.attr[n]);var e=t.slots;for(n in e)"string"==typeof e[n]&&(e[n]=t[e[n]]);it(t),ot(t)}v=function(t,n){function e(){B.apply(this,arguments),r&&r.apply(this,arguments)}var r;if(null==n||0===n.length)return r=(a=t).hasOwnProperty("constructor")?a.constructor:null,null!=(s=U("include"))&&(a.__resource=s.url),L(a),ge(((e.prototype=a).constructor=e).prototype,fn),e;for(var i=[],o=0;o<n.length;o++)"string"==typeof n[o]&&null!=(S=n[o]=H(n[o]))&&"Resolver"===S.name&&(un("Inheritance error: private component"),n[o]={}),"function"==typeof n[o]&&i.push(n[o]);for(var l,s=t.hasOwnProperty("constructor")?t.constructor:null,u=0===i.length?null:i.pop(),a=B,c=(null==u&&(u=B,a=null),V(u,a,s,i)),f=u.prototype,o=$.length=0;o<n.length;o++)(S=n[o])!==u&&("function"==typeof S?(l=null==R?S.prototype:function t(n,e){if(null==R)return n;var r=Object.getOwnPropertyNames(n);for(var i=0;i<r.length;i++){var o=r[i];null==e[o]&&(e[o]=n[o])}var l=R(n);if(null==l||l===Object.prototype)return e;return t(l,e)}(S.prototype,on(null)),$.push(l)):$.push(S));var p,h,d,v=on(null),m=t,g=f,y=v;for(d in m)"constructor"!==d&&"template"!==d&&"nodes"!==d&&(null!=(p=g[d])&&null!=(h=m[d])&&"function"===F(m,d,h,p,y)&&(m.super=null));for(o=$.length-1;-1<o;o--){var b,x,w,_=$[o],k=(x=b=w=E=C=N=k=void 0,t),N=f,C=_,E=v;for(w in C)"constructor"!==w&&"template"!==w&&"nodes"!==w&&(void 0===(b=k[w])&&(b=N[w]),x=C[w],null==b?k[w]=x:("function"==typeof b&&(k.super=null),"function"===F(k,w,b,x,E)&&(k.super=null)))}for(I in v){for(var O=null,A=$.length,o=0;o<A+2;o++){var S=o<A?$[o]:null,T=(o===A&&(S=f),(S=o===A+1?t:S)[I]);null!=T&&(O=null==O?T:P(T,O))}t[I]=O}for(var j=null,o=$.length-1;-1<o;o--)j=D($[o],j);j=D(f,j),null!=(j=D(t,j))&&(t.template=j,t.nodes=null,c.prototype.nodes=null);var I,M=U("include"),M=(null!=M&&(t.__resource=M.url),L(t),t.meta);for(I in null==(M=null==M?t.meta={}:M).template&&(M.template="merge"),t)"constructor"!==I&&null!=t[I]&&(c.prototype[I]=t[I]);for(I in fn)null==c.prototype[I]&&(c.prototype[I]=fn[I]);return c}}(),!function(){var t;(t=n=n||{}).using=function(t,n){if(null==n.dispose)return console.warn("Expects `disposable` instance"),n;ft(t,"dispose",function(){n&&n.dispose(),n=null})},t.on=function(t,n){for(var e=[],r=2;r<arguments.length;r++)e[r-2]=arguments[r];var i=n.on||n.addListener||n.addEventListener||n.bind,o=n.off||n.removeListener||n.removeEventListener||n.unbind;null==i||null===o?console.warn("Expects `emitter` instance with any of the methods: on, addListener, addEventListener, bind"):(i.apply(n,e),ft(t,"dispose",function(){n&&o.apply(n,e),n=null}))},t.onMany=function(t,e,r){var n=e.on||e.addListener||e.addEventListener||e.bind,i=e.off||e.removeListener||e.removeEventListener||e.unbind;if(null==n||null===i)console.warn("Expects `emitter` instance with any of the methods: on, addListener, addEventListener, bind");else{for(var o in r){var l=r[o];n.call(e,o,l)}ft(t,"dispose",function(){for(var t in r){var n=r[t];e&&i.call(e,t,n)}e=null})}},t.subscribe=function(t,n){for(var e=[],r=2;r<arguments.length;r++)e[r-2]=arguments[r];if(null==n.subscribe)console.warn("Expects `IObservable` instance with subscribe/unsubscribe methods");else{var i=n.subscribe.apply(n,e);if(null==n.unsubscribe&&(null==i||null==i.dispose))throw Error("Invalid subscription: don`t know how to unsubscribe");ft(t,"dispose",function(){if(null!=n)return i&&i.dispose?(i.dispose(),void(n=i=null)):void(n.unsubscribe&&(n.unsubscribe(e[0]),i=n=null))})}}}(),u={create:function(){for(var t=[],n=0;n<arguments.length;n++)t[n]=arguments[n];var e=t.pop();return v(e,t)},createExt:function(t,n){return v(t,n)},createClass:function(){throw Error("@Obsolete: createClass")},initialize:function(t,n,e,r,i){if(null==t)throw Error("Undefined is not a component");var o;function l(t){o={controller:t,type:an.COMPONENT}}if(null==r&&(e&&null!=e.nodeType?(r=e,e=null):n&&null!=n.nodeType&&(r=n,n=null)),"string"==typeof t)if(/^[^\s]+$/.test(t)){var s=H(t);if(null==s)throw Error("Component not found: "+t);l(s)}else l(v({template:t}));else"function"==typeof t&&l(t);null==(i=null==i&&null!=r?lt.resolveCompo(r):i)&&(i=new pn);s=ze(o,n,e,null,i),t=i.components[i.components.length-1];return null!=r&&(r.appendChild(s),vt.signal.emitIn(t,"domInsert")),t},find:mt,findAll:gt,closest:yt,children:Mt,child:$t,dispose:st,ensureTemplate:at,attachDisposer:ct,attach:ft,gc:n,element:{getCompo:function(t){return lt.resolveCompo(t,!0)},getModel:function(t){var n=lt.resolveCompo(t,!0);if(null==n)return null;for(var e=n.model;null==e&&null!=n.parent;)e=(n=n.parent).model;return e}},config:Tt,pipe:d.pipe,resource:function(t){for(var n=t;null!=n;){if(n.resource)return n.resource;n=n.parent}return include.instance()},plugin:function(t){eval(t)},Dom:{addEventListener:Ct},signal:vt.signal,slot:vt.slot,DomLite:C,pause:xt.pause,resume:xt.resume,await:xt.await}}(),!function(){var u=this&&this.__spreadArray||function(t,n,e){if(e||2===arguments.length)for(var r,i=0,o=n.length;i<o;i++)!r&&i in n||((r=r||Array.prototype.slice.call(n,0,i))[i]=n[i]);return t.concat(r||Array.prototype.slice.call(n))};function i(t,n,e,r){Object.defineProperty(t,n,{configurable:!0,enumerable:!0,get:function(){var t=bt[r](this,e);return null!=t&&Object.defineProperty(this,n,{configurable:!0,enumerable:!0,value:t}),t},set:function(t){null!=t&&Object.defineProperty(this,n,{value:t})}})}e=function(s){return function(t,n,e){var r=null!=(r=t.slots)?r:t.slots={},i="string"==typeof s?s:null==s?void 0:s.name,o="string"!=typeof s&&(null!=(o=null==s?void 0:s.private)&&o),l=null==e?t[n]:e.value;return r[null!=i?i:n]=o?function(){for(var t=[],n=0;n<arguments.length;n++)t[n]=arguments[n];return l.call.apply(l,u([this],t,!1)),!1}:l,e}},o=function(t){return e({name:t,private:!0})},l=function(o,l){return function(t,n,e){var r=null!=(r=t.pipes)?r:t.pipes={},i=null!=(i=r[o])?i:r[o]={},r=null==e?t[n]:e.value;return i[null!=l?l:n]=r,e}},s=function(i){return function(t,n,e){var r=null!=(r=t.events)?r:t.events={},t=null==e?t[n]:e.value;return r[i]=t,e}},a=function(i){return function(t,n,e){var r=null!=(r=t.hotkeys)?r:t.hotkeys={},t=null==e?t[n]:e.value;return r[i]=t,e}},c=function(i){return function(t,n,e){var t=function(t,n){var e=t.meta;null==e&&(e=t.meta=((t={})[n]={},t));return null!=(t=e[n])?t:e[n]={}}(t,"attributes"),r=null==i?void 0:i.name;t[r=null==r?n[0]+n.substring(1).replace(/[A-Z]/g,function(t){return"_".concat(t.toLowerCase())}):r]=rn(i,{name:n})}},f=function(r){return function(t,n,e){i(t,n,r,"compos")}},p=function(r){return function(t,n,e){i(t,n,r,"elements")}},h=function(r){return function(t,n,e){i(t,n,r,"queries")}}}(),this&&this.__extends||function(){var r=function(t,n){return(r=Object.setPrototypeOf||{__proto__:[]}instanceof Array&&function(t,n){t.__proto__=n}||function(t,n){for(var e in n)Object.prototype.hasOwnProperty.call(n,e)&&(t[e]=n[e])})(t,n)};return function(t,n){if("function"!=typeof n&&null!==n)throw new TypeError("Class extends value "+String(n)+" is not a constructor or null");function e(){this.constructor=t}r(t,n),t.prototype=null===n?Object.create(n):(e.prototype=n.prototype,new e)}}());pn=function(n){function t(){var t=n.call(this)||this;return!0!==t.__constructed&&(t.__constructed=!0,r(t)),null!=t.pipes&&u.pipe.addController(t),null!=t.compos&&(t.compos=on(t.compos)),null!=t.attr&&(t.attr=on(t.attr)),null!=t.scope&&(t.scope=on(t.scope)),t}return i(t,n),t.prototype.emitIn=function(t){for(var n=[],e=1;e<arguments.length;e++)n[e-1]=arguments[e];return vt.signal.emitIn(this,t,this,n),this},t.prototype.emitOut=function(t){for(var n=[],e=1;e<arguments.length;e++)n[e-1]=arguments[e];return vt.signal.emitOut(this,t,this,n),this},t.create=u.create,t.createExt=u.createExt,t.createClass=u.createClass,t.initialize=u.initialize,t.find=u.find,t.findAll=u.findAll,t.closest=u.closest,t.children=u.children,t.child=u.child,t.dispose=u.dispose,t.ensureTemplate=u.ensureTemplate,t.attachDisposer=u.attachDisposer,t.attach=u.attach,t.gc=u.gc,t.element=u.element,t.config=u.config,t.pipe=u.pipe,t.resource=u.resource,t.plugin=u.plugin,t.Dom=u.Dom,t.signal=u.signal,t.slot=u.slot,t.DomLite=u.DomLite,t.pause=u.pause,t.resume=u.resume,t.await=u.await,t.deco={pipe:l,slot:e,slotPrivate:o,attr:c,event:s,hotkey:a,refCompo:f,refElement:p,refQuery:h},t}(ln(fn))}(),(Be=function(){for(var t,n=[],e=0;e<arguments.length;e++)n[e]=arguments[e];if(!(this instanceof Be))return t=n.pop(),v(t,n)}).prototype=fn,rn(Be,u)}(),!function(){var x,s,u,a,n,e,r,i,t,o,l;function C(t,n,e,r,i,o,l){n=n(t,r,i,o,l,e);return null==n?null:"string"!=typeof n&&Jt(n)?0===n.length?null:n.join(""):n}!function(){var r,e;function i(t){var n=e.call(this)||this;return n.async=!1,n.defers=null,n._id=0,n._models=null,n._modules=null,n._redirect=null,(n._rewrite=null)!=t&&rn(n,t),n}(this&&this.__extends||(r=function(t,n){return(r=Object.setPrototypeOf||{__proto__:[]}instanceof Array&&function(t,n){t.__proto__=n}||function(t,n){for(var e in n)Object.prototype.hasOwnProperty.call(n,e)&&(t[e]=n[e])})(t,n)},function(t,n){if("function"!=typeof n&&null!==n)throw new TypeError("Class extends value "+String(n)+" is not a constructor or null");function e(){this.constructor=t}r(t,n),t.prototype=null===n?Object.create(n):(e.prototype=n.prototype,new e)}))(i,e=tn),i.clone=function(t){var n,e={};for(n in t)n in o==!1&&(e[n]=t[n]);return new i(e)},Ue=i;var o={async:1,defers:1,_id:0,_models:1,_modules:1,_redirect:1,_rewrite:1}}(),Y={id:1,document:void 0===Wt?null:Wt},x=function(t,n){for(var e=t;null!=e;e=e.parent)if(null!=e.handlers){var r=e.handlers[n];if(null!=r)return d(e,n,r),!0}return!1},s=function(t,n,e,r){var i=null!=t.meta&&t.meta.readArguments||null,i=null==i?null:i(t.expression,n,e,r);return null!=t.model?rn(t.model,i):t.model=i||n},u=function(t,n,e,r,i){var o=t.attr,l=n.attr;if(null==l)l={};else for(var s in l=on(l)){var u=l[s];"function"==typeof u&&(l[s]=u("compo-attr",e,r,i,t,s))}for(s in t.attr=l,null!=t.meta&&(null!=t.meta.readAttributes&&t.meta.readAttributes(t,l,e,i),null!=t.meta.readProperties&&t.meta.readProperties(t,l,e,i)),o){var a,c=l[s],f=null;null!=c&&"class"!==s||(a=o[s],f=Xt(a)?a("compo-attr",e,r,i,t,s):a),"class"===s?l[s]=null==c?f:c+" "+f:null==c&&(l[s]=f)}return l},a=function(t,n,e,r,i){var o=n.props;if(null!=o)for(var l in o){var s=o[l],s=Xt(s)?s("compo-prop",e,r,i,t,l):s;en(t,l,s)}},t=function(u){return function(t,n,e,r,i,o,l){var s=ot.getDecoType(n);return null==s?(Mt("Unsupported node to decorate",n),u(n,e,r,i,o,l)):"NODE"===s?ot.wrapNodeBuilder(t,u,e,r,o)(n,e,r,i,o,l):"COMPO"===s?ot.wrapCompoBuilder(t,u,e,r,o)(n,e,r,i,o,l):"METHOD"===s?(ot.wrapMethodNode(t,n,e,r,o),u(n,e,r,i,o,l)):void 0}},n=function(c){var f=t(c);return function(t,n,e,r,i,o){if(null!=t)for(var l=t.length,s=0;s<l;s++){var u,a=t[s];16===a.type?(u=s,s=ot.goToNode(t,s,l),u=t.slice(u,s),f(u,t[s],n,e,r,i,o)):c(a,n,e,r,i,o)}}},e=function(t){var n,N,e,r;return e=null!=(n=t.document)?n:void 0===Wt?null:Wt,r=t.create,N=function(t){return r(t,e)},function(t,n,e,r,i,o){var l=N(t.tagName);if(null!=l){null!=o&&(o.push(l),null!=(o=i.ID)&&l.setAttribute("x-compo-id",o)),null!=r&&r.appendChild(l);o=t.attr;if(null!=o){var s,u=l,a=t,c=o,f=n,p=e,h=r,d=i;for(s in c){var v,m=c[s],m=Xt(m)?C("attr",m,s,f,p,u,d):m;null==m||""===m&&"value"!==s||(null!=(v=W[s])?v(a,m,f,p,u,d,h):u.setAttribute(s,m))}}o=t.props;if(null!=o){var g,y=l,b=o,x=n,w=e,_=i;for(g in b){var k=b[g],k=Xt(k)?C("prop",k,g,x,w,y,_):k;null!=k&&en(y,g,k)}}return l}}},T=function(t,n){nt(t,n)},nt=function(t){for(var n=[],e=1;e<arguments.length;e++)n[e-1]=arguments[e];var r=t.components;null==r?t.components=n:r.push.apply(r,n)},et=function(t,n,e,r,i,o){if(null==t)return null;var l=[];return Rt(t,n,e,r,i,l),Qt(o)&&o.push.apply(o,l),l},rt=function(t){pn.signal.emitIn(t,"domInsert")},r=function(d,t){return function(t,n,e,r,i,o){var l,s,u,a,c,f,p,h=t.tagName;return null==(l=null==(l=null==(l=null!=t.controller?t.controller:l)?$t[h]:l)&&x(i,h)?$t[h]:l)?(h=t,s=n,u=e,a=r,f=i,c=o,h.ID=++Y.id,T(f,h),null==h.model&&(h.model=s),s=h.elements=[],h.render?h.render(h.model,u,a,f,s):d(h.nodes,h.model,u,a,h,s),null!=c&&0!==s.length&&S(c,s),null):(f=!1,"function"==typeof l?p=new l(t,n,e,r,i,o):(p=l,f=!0),(f?m:v)(p,t,n,e,r,i,o))};function v(t,n,e,r,i,o,l){t.ID=++Y.id,t.parent=o,t.expression=n.expression,t.node=n,null==t.compoName&&(t.compoName=n.tagName),null==t.nodes&&(t.nodes=n.nodes),u(t,n,e,r,i),a(t,n,e,r,i),B("compoCreated",t,void 0,r,i,n);n=s(t,e,r,o);return Xt(t.renderStart)&&t.renderStart(n,r,i),T(o,t),!0===t.async?(e=He(t,n,r,i,l,t.renderEnd),t.await(e),null):(null!=t.tagName&&(t.nodes={tagName:t.tagName,attr:t.attr,nodes:t.nodes,type:1}),"function"==typeof t.render?(t.render(t.model,r,i,o,l),null):t)}function m(t,n,e,r,i,o,l){var s,u=t.__Ctor,a=!1;if(null!=u)s=new u(n,o);else{for(var c in s=t,n)s[c]=n[c];s.parent=o}var f=s.attr;if(null!=f)for(var c in f)"function"==typeof f[c]&&(f[c]=f[c]("attr",e,r,i,o,c));Xt(s.renderStart)&&s.renderStart(e,r,i,o,l),s.ID=++Y.id,s.node=n,T(o,s);u=o.components.length-1;return Xt(s.render)&&(a=!0,t=s.render(e,r,i,o,l),S(l,t),Xt(s.renderEnd)&&null!=(l=s.renderEnd(t,e,r,i,o))&&((o.components[u]=l).components=null==s.components?o.components.splice(1+u):s.components)),!0===a?null:s}},i=function(t){var e=null!=(t=null==t?void 0:t.document)?t:Y.document;return function(t,n,e,r,i){var o=t.content;if("function"!=typeof o)f(r,o);else{var l=o("node",n,e,r,i,null,t);if("string"==typeof l)f(r,l);else{for(var s="",u=l.length,a=0;a<u;a++){var c=l[a];"object"==typeof c?(""!==s&&(f(r,s),s=""),null==c.nodeType?s+=c.toString():r.appendChild(c)):s+=c}""!==s&&f(r,s)}}};function f(t,n){t.appendChild(e.createTextNode(n))}},o=function(t){null!=t&&t.document&&(Y.document=t.document);var d=e(t),v=n(b),m=r(b),g=i(t),y=Y.document;function b(t,n,e,r,i,o){if(null==t)return r;var l,s=n,n=o,o=r,r=t.type,u=i,i=(null==u&&(u=new an.Component),null==e&&(e=new Ue),null==r&&(Jt(t)?r=10:null!=t.tagName?r=1:null!=t.content&&(r=2)),t.tagName);if("else"===i)return o;if(1===(r=1===r&&null!=$t[i]?4:r)&&null!=Z[i]&&(r=15),null==o&&1!==r&&(o=y.createDocumentFragment()),2===r)return g(t,s,e,o,u),o;if(10===r)return v(t,s,e,o,u,n),o;if(15===r){var a=Z[i];if(null==a){if(null==$t[i]&&!x(u,i))return un("<mask: statement is undefined>",i),o;r=4}if(15===r)return a.render(t,s,e,o,u,n),o}if(1===r&&(o=d(t,s,e,o,u,n),n=null),4===r){if(null==(u=m(t,s,e,o,u,n)))return o;l=[],(t=u).model!==s&&null!=u.model&&(s=u.model)}i=t.nodes;if(null!=i&&(null!=n&&null==l&&(l=n),(Jt(i)?v:b)(i,s,e,o,u,l)),4===r){if(null==t.tagName){var c,f=null==(a=t.handlers)?void 0:a.attr;for(c in t.attr){var p,h=t.attr[c];null!=h&&((p=null)!=(p=null==(p=null!=f&&Xt(f[c])?f[c]:p)&&null!=W[c]?W[c]:p)&&p(t,h,s,e,l[0],u))}}
//!if (!NODE)
Xt(t.renderEnd)&&t.renderEnd(l,s,e,o)}return null!=n&&null!=l&&n!==l&&S(n,l),o}return b},Rt=o({create:function(t,n){return n.createElement(t)}}),He=function(m,g,y,t,b,x){var w=Y.document.createComment("");return t.appendChild(w),null!=b&&b.push(w),function(){var t=m,n=g,e=y,r=w,i=b,o=x;if(!0!==t.disposed){null!=t.tagName&&t.tagName!==t.compoName&&(t.nodes={tagName:t.tagName,attr:t.attr,nodes:t.nodes,type:1}),null!=t.model&&(n=t.model);var l,s=t.nodes,u=[];if(null!=s&&(l=Wt.createDocumentFragment(),Rt(s,n,e,l,t,u),r.parentNode.insertBefore(l,r)),null!=i&&0<u.length)for(var a=[0,1].concat(u),s=oe(i,r),c=(-1<s&&(a[0]=s,i.splice.apply(i,a)),t.parent);null!=c;){var f=c.$||c.elements;if(null!=f){var p=oe(f,r);if(-1===p)break;a[0]=p,f.splice.apply(f,a)}c=c.parent}if(null==t.tagName){var h,d=null==(l=t.handlers)?void 0:l.attr;for(h in t.attr){var v=null;null!=(v=null==(v=d&&Xt(d[h])?d[h]:v)&&Xt(W[h])?W[h]:v)&&v(r,t.attr[h],n,e,u[0],t)}}Xt(o)&&o.call(t,u,n,e,r.parentNode)}}},Q=o({create:function(t,n){return n.createElementNS(l,t)}}),l="http://www.w3.org/2000/svg"}(),Dt={allowCache:!0,preprocessor:{style:null,script:null},base:null,modules:"default",getFile:null,getScript:null,getStyle:null,getData:null,getJson:null,buildStyle:null,buildScript:null,buildData:null},Ve=function(t,n,e){var r,i=arguments,o=i.length;if(0===o)return Dt;if(1===o){if(Yt(r=i[0]))return rn(Dt,r),void B("config",r);if(Zt(r))return nn(Dt,r)}2===o&&(!1===M(Dt,o=i[0])&&sn("Unknown configuration property",o),en(r={},o,i[1]),en(Dt,o,i[1]),B("config",r))},!function(){var M,_,k,$,V,s,p,R,F,P,w,y,G,b,x,D,N,C,W,t,E,r,o,z,O,q,a,A,S,T,j,K,X,Y,Q,J,I,L,Z,e,l,u,tt,nt,et,rt,i,it,ot,lt,st,h,d,ut,at,ct,ft;function B(t,n,e,r,i){null==t.attributes&&(t.attributes=[]),t.attributes.push({name:n,value:"function"==typeof e?e():e,type:r,pos:i})}function f(t,n,e,r){for(var i=e,o=t;i<r&&null!=o;)o=o[n[i]],i++;return o}function pt(t,n,e,r){for(var i=t;null!=i;){var o=i.scope;if(null!=o){o=f(o,n,e,r);if(void 0!==o)return o}i=i.parent}return null}function v(t){return 65<=t&&t<=122||36===t||95===t}function m(t,n){if(0===n)return!1;n=t.charCodeAt(--n);return 92===n&&!m(t,n)}function ht(t,n,e){t=t.substring(n,e);return-1===t.indexOf(p)?t:dt(t)}function dt(t){return t.replace(/\\~/g,"~")}function g(t,n,e){this.prop=t,this.expr=n,this.pos=e}function U(t,n){return t.charCodeAt(n)}function H(t,n,e,r){for(;n<e;n++)if(r===U(t,n))return n;return n}function n(t,n){var e=n.constructor;return n.name=t,n.optional=!1,n.token=null,e.prototype=n,e}function vt(t){throw Error("Lexer pattern: "+t)}function mt(t){var l=A(t);return function(t,n,e,r,i,o){return a(l,t,n,e,r,i,o)}}function gt(t,n){for(var e="";t--;)e+=n;return e}function yt(t){return null==t.nodes||Jt(t.nodes)&&0===t.nodes.length}function c(t){return-1===t.indexOf("'")?"'"+t+"'":-1===t.indexOf('"')?'"'+t+'"':'"'+t.replace(/"/g,'\\"')+'"'}function bt(t){return null==t?null:Xt(t)?t():t}function xt(o){Ct[o]=function(t,n,e,r,i){r=new st(o,r);return[r,lt(t,n,e,r,null,i),10]}}function wt(t,n){for(var e=t.length,r=-1,i="";++r<e;)i+=n(t[r]),r<e-1&&(i+=", ");return i}function _t(t){return t.compo}function kt(t){var n=t.name;return null!=t.type&&(n+=": "+t.type),n}Et=function(t,n,e,r,i){for(var o,l=0,s=n;n<e;n++)if(34===(o=t.charCodeAt(n))||39===o)n=k(t,n+1,e,34===o?'"':"'");else if(o===r)l++;else if(o===i&&-1==--l)return n;return Nt("Group was not closed",t,s),e},M=function(t,n,e){for(var r;n<e;)if(36===(r=t.charCodeAt(n))||95===r)n++;else{if(!(48<=r&&r<=57||65<=r&&r<=90||97<=r&&r<=122))break;n++}return n},_=function(t,n,e){for(var r;n<e;)if(36===(r=t.charCodeAt(n))||95===r||58===r)n++;else{if(!(48<=r&&r<=57||65<=r&&r<=90||97<=r&&r<=122))break;n++}return n},k=function(t,n,e,r){for(var i=n;-1!==(n=t.indexOf(r,n));){if(92!==t.charCodeAt(n-1))return n;n++}return Nt("Quote was not closed",t,i-1),e},$=function(t,n,e){for(var r=n;r<e;r++)if(32<t.charCodeAt(r))return r;return r},V=function(t,n){for(;0<n;n--)if(32<t.charCodeAt(n))return n;return n},s=function(t,n,e){for(;n<e;n++)if(t.charCodeAt(n)<33)return n;return n},p="~",R=126,F=91,P=93,St=function(t,n){t&&2===t.length?n&&1===n.length?(R=t.charCodeAt(0),F=t.charCodeAt(1),P=n.charCodeAt(0),p=t[0],t[1],0):un("Interpolation End must be of 1 Character"):un("Interpolation Start must contain 2 Characters")},w={script:1,style:1,template:1,markdown:1},jt=function(t){w[t]=1},y=function(t,n,e){for(var r,i,o={},l=n;l<e&&(l=$(t,l,e))!==e;){for(n=l;l<e&&!(61===(i=t.charCodeAt(l))||i<33);l++);if(r=t.substring(n,l),(l=$(t,l,e))===e){o[r]=r;break}61!==t.charCodeAt(l)?o[r]=r:(l=n=$(t,l+1,e),34===(i=t.charCodeAt(l))||39===i?(l=k(t,l+1,e,39===i?"'":'"'),o[r]=t.substring(n+1,l),l++):(l=s(t,l,e),o[r]=t.substring(n,l)))}return o},G=function(t,n,e,r){for(var i,o,l,s,u=1;n<e&&(n=$(t,n,e))!==e;){switch(o=n,s=t.charCodeAt(n)){case 61:n++,u=2;continue;case 123:case 59:case 62:case 47:u=3;break;case 40:n=Et(t,++o,e,40,41),null!=l&&(r[l]=l),l="expression",i=t.substring(o,n),n++,u=2;break;case 39:case 34:n=k(t,++o,e,39===s?"'":'"'),i=t.substring(o,n),n++;break;default:for(n++;n<e&&!((s=t.charCodeAt(n))<33||61===s||123===s||59===s||62===s||47===s);n++);i=t.substring(o,n)}if(2===u)r[l]=i,u=1,l=null;else{if(null!=l&&(r[l]=l,l=null),3===u)break;l=i}}return n},dn=function(t,n){var e,r,i,o,l,s,u,a,c={filename:null,positions:!1},f=(null!=n&&("string"==typeof n?c.filename=n:(c.filename=n.filename,c.positions=n.positions)),new an.Fragment),p=f,h=10,d=3,v=0,m=t.length,g=(p.source=t,p.filename=c.filename,c.positions),y=g;t:for(;;){for(;v<m&&(T=t.charCodeAt(v))<33;)v++;if(47===T){if(47===(a=t.charCodeAt(v+1))){var b=v;for(v++;10!==T&&13!==T&&v<m;)T=t.charCodeAt(++v);y&&((_=new an.CommentNode(t.substring(b,v),f)).sourceIndex=b,f.nodes.push(_));continue}if(42===a){b=v;1===(v=t.indexOf("*/",v+2)+2)&&(Nt("Block comment has no ending",t,v),v=m),y&&((_=new an.CommentNode(t.substring(b,v),f)).sourceIndex=b,f.nodes.push(_));continue}}if(4===d&&(null!=e&&(f.attr.class=vn(e,g),e=null),null!=o&&(1==g&&B(f,o,u,"attribute",v),f.attr[o]=o,o=s=r=null)),null!=r){if(4===h)null==o?(o=r,s="attribute",l=i):u=r,null!=o&&null!=u&&("class"!==o?(f.attr[o]=u,1==g&&B(f,o,u,null!=s?s:"attribute",l)):(e=null==e?u:e+" "+u,1==g&&B(f,o,u,null!=s?s:"class",l)),o=s=u=null);else{if(13===h){null!=o&&null!=r||Nt("Unexpected property value state",t,v,T,h),null==f.props&&(f.props={}),f.props[o]=r,1==g&&B(f,o,r,"property",v),h=4,d=13,o=s=r=null;continue}if(3===d){var x=Ct[r];if(null!=x){var w,_=(w=x(t,v,m,f,c))[0],x=w[2];if(v=w[1],h=0===x?10:x,null!=_){_.sourceIndex=i;var k=At[r];if(null==k||null!=(k=k(f,_))&&(f.__single=!0,f=k),f.appendChild(_),0!==x)f=_;else if(!0===f.__single)for(;null!=(f=f.parent)&&null!=f.__single;);}r=null;continue}(k=new an.Node(r,f)).sourceIndex=i,f.appendChild(k),f=k,h=4}else if(6===d){if((k=new an.TextNode(r,f)).sourceIndex=O,f.appendChild(k),!0===f.__single)for(;null!=(f=f.parent)&&null!=f.__single;);h=10}}r=null}if(m<=v){4===h&&(null!=e&&(f.attr.class=vn(e,g)),null!=o&&(f.attr[o]=o)),T=null;break}if(11===h){for(f=f.parent;null!=f&&null!=f.__single;)f=f.parent;null==f&&(f=p,Nt("Unexpected tag closing",t,V(t,v-1))),h=10}switch(T){case 60:if(10!==h)break;if((_=(w=D(t,v,!0))[0]).sourceIndex=v,v=w[1],h=10,r=null,f.appendChild(_),!0===f.__single)for(;null!=(f=f.parent)&&null!=f.__single;);continue;case 123:d=h,h=10,v++;continue;case 62:d=h,h=10,v++,f.__single=!0;continue;case 59:if(null!=f.nodes){v++;continue}case 125:125!==T||3!==h&&4!==h||v--,v++,d=h,h=11;continue;case 39:case 34:12===h?h=4:13!==h&&(d=h=6);for(var N=!1,C=!1,E=39===T?"'":'"',O=I=++v;-1<(v=t.indexOf(E,v))&&92===t.charCodeAt(v-1);)N=!0,v++;-1===v&&(Nt("Literal has no ending",t,I-1),v=m),v!==I||124!==(a=t.charCodeAt(v+1))&&a!==T||(C=!0,-1===(v=t.indexOf((124===a?"|":E)+E+E,I=v+2))&&(v=m)),i=I,r=t.substring(I,v),!0===N&&(r=r.replace(bn[E],E)),4===h&&"class"===o||(r=vn(r,g)),v+=C?3:1;continue}if(10===h){if(h=d=3,46===T||35===T){i=v,r="div";continue}if(91===T){if(0===(v=Et(t,I=v+1,m,T,93))){Nt("Attribute not closed",t,I-1),v=m;continue}var x=t.substring(I,v),A=new an.DecoratorNode(x,f);if(A.sourceIndex=I,f.appendChild(A),(v=$(t,v+1,m))!==m){if(46===(T=t.charCodeAt(v))||35===T||91===T||65<=T&&T<=122||36===T||95===T){d=h=10;continue}Ce("Unexpected char after decorator. Tag is expected",t,v,T,h);break}}}else if(4===h)if(46===T)o="class",l=++v,s="dot",h=14;else if(35===T)o="id",l=++v,s="hash",h=14;else{if(61===T){v++,h=12,3===d&&null==o&&Nt("Unexpected tag assignment",t,v,T,h);continue}if(40===T){v=1+Et(t,I=1+v,m,T,41),f.expression=t.substring(I,v-1),f.type=an.STATEMENT;continue}if(91===T){++v,o=s=l=r=null,h=5;continue}if(null!=o){i=v,r=o;continue}}if(12!==h&&14!==h||(d=h,h=4),5===h)for(i=I=v;v<m;){if((v=M(t,v,m))===I){Ce("Invalid char in property",t,v,T,h);break t}if(46!==(T=t.charCodeAt(v))){if(o=t.substring(i,v),l=i,s="prop",T<=32&&(v=$(t,v,m),T=t.charCodeAt(v)),93!==T){Ce("Property not closed",t,v,T,h);break t}if((T=t.charCodeAt(++v))<=32&&(v=$(t,v,m),T=t.charCodeAt(v)),61!==T){Ce("Property should have assign char",t,v,T,h);break t}v++,h=13;continue t}I=++v}for(var S,T,j=!1,I=v;v<m;){if((T=t.charCodeAt(v))===R&&((S=t.charCodeAt(v+1))===F?(j=!0,v=1+Et(t,v+2,m,F,P),T=t.charCodeAt(v)):(65<=S&&S<=122||36===S||95===S)&&(j=!0)),64===T&&91===t.charCodeAt(v+1)&&(v=Et(t,v+2,m,91,93)+1,T=t.charCodeAt(v)),39===T||34===T||47===T||60===T||44===T){Ce("Unexpected char",t,v,T,h);break t}if(12!==d&&(46===T||35===T))break;if(T<33||61===T||62===T||59===T||40===T||123===T||125===T)break;v++}if(i=I,""===(r=t.substring(I,v))){Nt("String expected",t,v,T,h);break}if(!0===j){if(3===h){Nt("Invalid interpolation (in tag name)",t,v,r,h);break}if(4===h)if("id"===o||12===d)r=vn(r,g);else if("class"!==o){Nt("Invalid interpolation (in attr name)",t,v,r,h);break}}}T!=T&&Nt("IndexOverflow",t,v,T,h);n=f.parent,null!=n&&n!==p&&!0!==n.__single&&null!=f.nodes&&"imports"!==n.tagName&&Nt("Tag was not closed: "+f.tagName,t),n=p.nodes;return null!=n&&1===n.length?n[0]:p},b=function(t,n,e,r){if("."===t)return n;var t=t.split("."),i=t.length,o=t[0];if("$c"!==o&&"$"!==o||(Ae("accessor.compo","Use `this` instead of `$c` or `$`"),o="$"),"$u"===o&&(Ae("accessor.util","Use `_` instead of `$u`"),o="_"),"this"===o){for(var l=t,s=1,u=i,a=r;null!=a;){var c=f(a,l,s,u);if(void 0!==c)return c;a=a.parent}return null}if("$a"===o)return f(r&&r.attr,t,1,i);if("_"===o)return f(Te,t,1,i);if("$ctx"===o)return f(e,t,1,i);if("$scope"===o)return pt(r,t,1,i);if("global"===o)return f(Kt,t,0,i);e=f(n,t,0,i);return null!=e?e:pt(r,t,0,i)},vn=function(w,t){var n=function(t){var n=-1,e=!1;for(;-1!==(n=t.indexOf(p,n));){var r=t.charCodeAt(n+1);if(!0===(c=m(t,n))&&(e=!0),!1===c){if(r===F)break;if(v(r))break}n++}if(-1===n)return!0===e?dt(t):null;var i,o=t.length,l=[],s=0,u=0;for(;;){l[u++]=s===n?"":ht(t,s,n);var a,c,f=n+1,r=t.charCodeAt(f);for(s=r===F?(i=Et(t,f+1,o,F,P),a=t.substring(n+2,i),l[u++]=new g(null,a,n+2),n=i+1):v(r)?(i=function(t,n,e){var r;for(;n<e;)if(36===(r=t.charCodeAt(n))||95===r||46===r)n++;else{if(!(48<=r&&r<=57||65<=r&&r<=90||97<=r&&r<=122))break;n++}return n}(t,f,o),a=t.substring(n+1,i),l[u++]=new g(a,null,n+1),n=i):(l[u]+=t[f],f);-1!==(n=t.indexOf(p,n));){if(r=t.charCodeAt(n+1),!0===(c=m(t,n))&&(e=!0),!1===c){if(r===F)break;if(v(r))break}n++}if(-1===n)break}s<o&&(l[u]=!0===e?ht(t,s,o):t.substring(s));return l}(w);if(null==n)return w;if("string"==typeof n)return n;var _=n;return!0===t?_:function(t,n,e,r,i,o,l){if(void 0===t)return w;var s=_,u=t,a=n,c=e,f=r,p=i,h=o,d=l;if(("compo-attr"===u||"compo-prop"===u)&&2===s.length&&""===s[0])return s[1].process(a,c,f,p,h,u);for(var v,m=s.length,g=-1,y=null,b="",x=!0;++g<m;)!0===x?null==y?b+=s[g]:y.push(s[g]):null!=(v=s[g].process(a,c,f,p,h,u,d))&&(null==(y="object"==typeof v&&null==y?[b]:y)?b+=v:y.push(v)),x=!x;return null==y?b:y}},g.prototype.process=function(t,n,e,r,i,o,l){if(null!=this.prop)return b(this.prop,t,n,r);var s,u=this.expr,a=u.indexOf(":"),c=(-1!==a&&(0===a?u=u.substring(a+1):null!=(c=x.exec(u))&&(s=c[1],u=u.substring(a+1))),Ot[s=null!=s&&""!==s?s:"expression"]);return null==c?(un("Undefined custom util:",s),null):c(u,t,n,e,r,i,o,l)},x=/^\s*(\w+):/,N="[CDATA[",C="DOCTYPE",Ge=function(t){return D(t,0,!1)[0]},D=function(t,n,e){for(var r,i,o,l,s,u,a,c=b=new an.HtmlFragment,f=10,p=n,h=t.length;p<=h;){if(6===f&&b===c&&!0===e)return[c,p,0];if(4===f){if((p=G(t,p,h,b.attr))===h)break;v=d=g=m=void 0;var d,v,m=b,g=m.attr;for(d in g)null!=(v=g[d])&&v!==d&&(g[d]=vn(v));switch(null!=g.expression&&(m.expression=g.expression,m.type=an.STATEMENT),U(t,p)){case 47:b=b.parent,p=H(t,p,h,62);break;case 62:1===O[b.tagName.toLowerCase()]&&(b=b.parent)}p++;var y,b,x,m=b.tagName;"mask"!==m&&1!==w[m]||(y=(x=E.getContent(t,p,m))[0],p=x[1],"mask"===m?(b.parent.nodes.pop(),b=b.parent,(x=dn(y)).type!==an.FRAGMENT&&((m=new an.Fragment).appendChild(x),x=m),b.appendChild(x)):(b.appendChild(new an.TextNode(y)),b=b.parent)),f=6}else{if(60===(i=U(t,p))){if(33/*!*/===(i=U(t,++p))){if(45===U(t,p+1)&&45===U(t,p+2)){2===(p=t.indexOf("--\x3e",p+3)+3)&&(p=h),f=6;continue}if(t.substring(p+1,p+1+N.length).toUpperCase()===N){-1===(p=t.indexOf("]]>",o=p+1+N.length))&&(p=h),b.appendChild(new an.TextNode(t.substring(o,p))),p+=3,f=6;continue}if(t.substring(p+1,p+1+C.length).toUpperCase()===C){m=new an.Node("!"+C,b);m.attr.html="html",b.appendChild(m),p=H(t,p,h,62)+1,f=6;continue}}if(36===i||95===i||58===i||43===i||47===i||65<=i&&i<=90||97<=i&&i<=122){if(47===i&&(f=21,p=$(t,++p,h)),p=_(t,(o=p)+1,h),r=t.substring(o,p),21===f){b=function(t,n){if(1===O[n]){var e=t.nodes;if(0<(null==e?void 0:e.length))for(var r=e.length;-1<--r;)if(e[r].tagName===n){e[r].nodes=e.splice(r+1);break}return t}var i=t;for(;null!=i&&(null==i.tagName||i.tagName.toLowerCase()!==n);)i=i.parent;return null!=i?i.parent||i:(Nt("Unmatched closing tag",n),t)}(b,r.toLowerCase()),f=6,p=H(t,p,h,62),p++;continue}b=function(t,n){var e=n,r=W[t];if(null!=r)for(;null!=e&&null!=e.tagName&&1===r[e.tagName.toLowerCase()];)e=e.parent;n=new an.Node(t,e);return e.appendChild(n),n}(r,b),f=4;continue}p--}for(o=p,r="";p<=h;){if(60===(i=U(t,p))){if(36===(i=U(t,p+1))||95===i||58===i||43===i||47===i||33===i)break;if(65<=i&&i<=90||97<=i&&i<=122)break}38===i&&((s=l=null)!=(s=function(t,n,e){var r,i=7;if(35!==(r=U(t,n)))return null;var o=n+1;for(;++n<e;){if(0==--i)return null;if(!(48<=(r=U(t,n))&&r<=57)&&(!(65<=r&&r<=70)&&120!==r)){if(59===r)return t.substring(o,n);break}}return null}(t,p+1,h))?(u=s,a=void 0,l=(a=Number("0"+u))==a?String.fromCharCode(a):(Nt("Invalid Unicode Char",u),"")):null!=(s=function(t,n,e){for(var r=10,i=n;n<e;n++,r--){if(0===r)return null;var o=U(t,n);if(59===o)break;if(!(48<=o&&o<=57||65<=o&&o<=90||97<=o&&o<=122))return null;n++}return t.substring(i,n)}(t,p+1,h))&&(l=z(s)),null!=l&&(r+=t.substring(o,p)+l,o=(p=p+s.length+1)+1)),p++}""!==(r+=t.substring(o,p))&&(x=vn(r),b.appendChild(new an.TextNode(x,b)))}}n=c.nodes;return[null!=n&&1===n.length?n[0]:c,h,0]},z=function(t){
//!if (BROWSER)
var n;if(null!=t)return n=t.createElement("i"),function(t){return n.innerHTML="&"+t+";",n.textContent}}(void 0===Wt?null:Wt),O={area:1,base:1,br:1,col:1,embed:1,hr:1,img:1,input:1,keygen:1,link:1,menuitem:1,meta:1,param:1,source:1,track:1,wbr:1,"!doctype":1},W={tr:{tr:1,th:1,td:1},th:{th:1},td:{thead:1,td:1},body:{head:1,link:1,script:1},li:{li:1},p:{p:1},h1:{p:1},h2:{p:1},h3:{p:1},h4:{p:1},h5:{p:1},h6:{p:1},select:t={input:1,option:1,optgroup:1,select:1,button:1,datalist:1,textarea:1},input:t,output:t,button:t,datalist:t,textarea:t,option:{option:1},optgroup:{optgroup:1}},(E||(E={})).getContent=function(t,n,e){var r=n,i=n;return null==(e=o(e,n).exec(t))?i=n=t.length:n=(i=e.index)+e[0].length,[t.substring(r,i),n]},r={},o=function(t,n){var e=r[t];return(e=null==e?r[t]=new RegExp("<\\s*/"+t+"[^>]*>","gi"):e).lastIndex=n,e},q=function(t,n,e){var r=$(t,n,e),i=t.charCodeAt(r);if(34!==i&&39!==i)return Ce("A quote is expected",t,r),null;var o=!1,l=!1,s=39===i?"'":'"';for(n=++r;-1<(r=t.indexOf(s,r))&&92===t.charCodeAt(r-1);)o=!0,r++;-1===r&&(Nt("Literal has no ending",t,n-1),r=e),r===n&&t.charCodeAt(r+1)===i&&(l=!0,-1===(r=t.indexOf(s+s+s,n=r+2))&&(r=e));i=t.substring(n,r);return[i=!0===o?i.replace(bn[s],s):i,r+=l?3:1]},a=function(t,n,e,r,i,o,l){for(var s,u=e,a=t.length,c=0;c<a;c++)if(f=e,(e=(s=t[c]).consume(n,e,r,i,l))===f&&!0!==s.optional){if(!0===o)return u;var f="Token of type `"+s.name+"`";return s.token&&(f+=" Did you mean: `"+s.token+"`?"),Ce(f,n,e),u}return e},S=n("Whitespace",{constructor:function(t){this.optional=t},consume:$}),T=n("Const",{constructor:function(t){this.token=t},consume:function(t,n,e){var r=n+this.token.length;return(t=t.substring(n,r))===this.token?r:n}}),j=n("Var",{constructor:function(t){this.token=t},setter:function(t,n,e,r){t[this.token]=n,!0===(null==r?void 0:r.positions)&&(null==t.attributes&&(t.attributes=[]),t.attributes.push({type:"var",name:this.token,value:n,pos:e}))},consume:function(t,n,e,r,i){e=_(t,n,e);return e===n?n:(this.setter(r,t.substring(n,e),n,i),e)}}),K=n("ExtendedVar",{constructor:function(t,n){if(this.token=n,this.name=t,42===n.charCodeAt(0)){if("*"===n)return void(this.consume=this.consumeAll);if(3===n.length)return void(this.consume=this.consumeGroup);throw Error("`*` consumer expected group chars to parse")}this.rgx=new RegExp(n,"g")},setter:function(t,n,e,r){t[this.name]=n,!0===(null==r?void 0:r.positions)&&(null==t.attributes&&(t.attributes=[]),t.attributes.push({type:"extendedVar",name:this.name,value:n,pos:e}))},consumeAll:function(t,n,e,r,i){return this.setter(r,t.substring(n),n,i),e},consumeGroup:function(t,n,e,r,i){var o=this.token.charCodeAt(1),l=this.token.charCodeAt(2);return t.charCodeAt(n)!==o?j.prototype.consume.call(this,t,n,e,r,i):(l=Et(t,++n,e,o,l))===n?n:(this.setter(r,t.substring(n,l),n,i),l+1)},consume:function(t,n,e,r,i){this.rgx.lastIndex=n;t=this.rgx.exec(t);if(null==t||t.index!==n)return n;var o=t[0];return this.setter(r,o,t.index,i),n+o.length}}),X=n("CustomVar",{constructor:function(t,n){this.fn=e[n],this.token=t,this.name=t},setter:function(t,n,e,r){t[this.name]=n,!0===(null==r?void 0:r.positions)&&(null==t.attributes&&(t.attributes=[]),t.attributes.push({type:"customVar",name:this.name,value:n,pos:e}))},consume:function(t,n,e,r,i){for(var o=n;n<e&&!1!==this.fn(t.charCodeAt(n));n++);return n===o||this.setter(r,t.substring(o,n),o,i),n}}),e={accessor:function(t){return!0===e.token(t)||(58===t||46===t)},token:function(t){return 36===t||95===t||(48<=t&&t<=57||65<=t&&t<=90||97<=t&&t<=122)}},Y=n("CustomParser",{constructor:function(t,n){return new l[t](n)}}),l={flags:ln({name:"Flags",token:"",flags:null,optional:!0,constructor:function(t,n){this.optional=n,this.flags={};for(var e=t.replace(/\s+/g,"").split(";"),r=e.length,i=-1;++i<r;){var o=e[i],l=o.indexOf(":"),s=o.substring(0,l),o="|"+o.substring(l+1)+"|",l=this.token.length;this.flags[s]=[l,l+o.length],this.token+=o}},consume:function(t,n,e,r){for(var i=!1,o=n;o<e;){var o=$(t,o,e),l=_(t,o,e);if(l===o)break;var s,u=t.substring(o,l),a=this.token.indexOf("|"+u+"|")+1;if(0===a)break;for(s in this.flags){var c=this.flags[s],f=c[0];if(!(a<f)){f=c[1];if(!(f<a)){r[s]=u,i=!0;break}}}o=l}return i?o:n}})},Q=n("String",{constructor:function(t){this.tokens=t},consume:function(t,n,e,r){var i=t.charCodeAt(n);if(34!==i&&39!==i)return n;e=k(t,n+1,e,34===i?'"':"'");if(1!==this.tokens.length)throw Error("Not implemented");return r[this.tokens[0].token]=t.substring(n+1,e),++e}}),J=n("Array",{constructor:function(t,n,e,r){this.token=t,this.delim=e,this.tokens=n,this.optional=r},consume:function(t,n,e,r,i){for(var o,l,s,u=n;;){if(n===(l=a(this.tokens,t,n,e,o={},this.optional,i))){if(null==s)return n;throw Error("Next item expected")}if((s=null==s?[]:s).push(o),(n=l)===(l=this.delim.consume(t,n,e)))break;n=l}return r[this.token]=s,!0===(null==i?void 0:i.positions)&&(null==r.attributes&&(r.attributes=[]),r.attributes.push({type:"array",name:this.token,value:null!=(r=null==s?void 0:s.map(function(t){return t.attributes}).flat())?r:[],pos:u})),n}}),I=n("Punc",{constructor:function(t){this.before=new S(!0),this.delim=new T(t),this.after=new S(!0),this.token=t},consume:function(t,n,e){var r=this.before.consume(t,n,e),i=this.delim.consume(t,r,e);return r===i?n:this.after.consume(t,i,e)}}),L=n("Group",{constructor:function(t,n){this.optional=n,this.tokens=t},consume:function(t,n,e,r,i){var o=$(t,n,e),t=a(this.tokens,t,o,e,r,this.optional,i);return o===t?n:t}}),Z=n("OrGroup",{constructor:function(t){this.groups=t,this.length=t.length},consume:function(t,n,e,r){for(var i=n,o=0;o<this.length;o++)if((n=this.groups[o].consume(t,n,e,r))!==i)return n;return n}}),A=function(t,n,e){void 0===n&&(n=0,e=t.length);var r,i,o,l,s,u,a,c,f,p,h,d=[];t:for(;n<e;n++){switch(v=n,r=t.charCodeAt(n),i=o=!1,63===r&&(i=!0,v=++n,r=t.charCodeAt(n)),124===r&&(o=!0,v=++n,r=t.charCodeAt(n)),r){case 32:d.push(new S(i,n));continue;case 34:case 39:n=k(t,n+1,e,34===r?'"':"'"),d.push(new Q(A(t,v+1,n)));continue;case 36:var v=++n,m=!1,g=(r===t.charCodeAt(n)&&(m=!0,v=++n),n=_(t,n,e),t.substring(v,n));if(!1===i&&!1===m){d.push(new j(g)),n--;continue}if(91===(r=t.charCodeAt(n))){n=function(t,n,e,r,i,o){var l=++r,s=(r=Et(e,r,i,91,93),A(e,l,r));r++,40!==e.charCodeAt(r)&&vt("Punctuation group expected");l=++r,r=Et(e,r,i,40,41);i=e.substring(l,r);return n.push(new J(t,s,new I(i),o)),r}(g,d,t,n,e,i);continue}if(40===r){m=g,c=d,p=n,h=void 0,h=++p,p=Et(f=t,p,e,40,41),c.push(new K(m,f.substring(h,p))),n=p;continue}if(60===r){c=g,m=d,f=n,h=void 0,h=++f,f=_(p=t,f,e),m.push(new X(c,p.substring(h,f))),n=f;continue}if(123===r){m=g,g=d,u=n,a=void 0,a=++u,u=Et(s=t,u,e,123,125),g.push(new Y(m,s.substring(a,u))),n=u;continue}vt("Unexpected extended type");continue;case 40:if(!0===i||!0===o){g=i,m=d,s=n,a=void 0,a=++s,u=(u=o)?Z:L,s=Et(l=t,a,e,40,41),m.push(new u(A(l,a,s),g)),n=s;continue}case 44:case 41:case 91:case 93:case 123:case 125:d.push(new I(String.fromCharCode(r)));continue}for(;n<e;)if(!(32<(r=t.charCodeAt(++n))&&34!==r&&39!==r&&36!==r&&44!==r&&63!==r&&n!==e)){d.push(new T(t.substring(v,n))),--n;continue t}}for(var y,b=d.length,x=-1,w=1<b;!0===w&&++x<b;)(y=d[x])instanceof L!=!1&&!0===y.optional||(w=!1);return d},Tt=function(t,n,e,r,i,o){return 1===arguments.length&&"string"==typeof t?mt(t):u(Array.prototype.slice.call(arguments))},u=function(c){for(var f=c.length,t=-1;++t<f;)c[t]=function(t){if("string"==typeof t)return{type:"single",optional:"?"===t[0],consumer:mt(t)};var n=t.length;for(;-1<--n;)t[n]=mt(t[n]);return{type:"any",consumer:t,optional:!1}}(c[t]);return function(t,n,e,r,i,o){for(var l=-1,s=n;++l<f;){var u=s,a=c[l];if((s=function(t,n,e,r,i,o,l){switch(t.type){case"single":return t.consumer(n,e,r,i,o,l);case"any":return function(t,n,e,r,i,o,l){var s=e,u=t.length,a=-1;for(;++a<u;)if(e=t[a](n,e,r,i,!0,l),s!==e)return e;!0!==o&&t[0](n,s,r,i,o,l);return s}(t.consumer,n,e,r,i,o,l);default:throw Error("Unknown sequence consumer type: "+t.type)}}(a,t,s,e,r,i||a.optional,o))===u&&!0!==a.optional)return u}return s}},i={minify:!0,indent:4,indentChar:" "},We=function(t,n){return null==t?"":("string"==typeof t&&(t=dn(t)),null==n?n=on(i):"number"==typeof n?(e=n,(n=on(i)).indent=e,n.minify=0===e):(0<(n=ge(n,i)).indent&&(n.minify=!1),!0===n.minify&&(n.indent=0)),new it(t,n).toString());var e},it=ln({string:"",indent:0,indentStr:"",minify:!function(t){var n,e="";for(n in t){0!==e.length&&(e+=" "),e+=n;var r=bt(t[n]);r!==n&&(e+="="+c(r))}return e},opts:null,ast:null,constructor:function(t,n){this.opts=n,this.ast=t,this.minify=n.minify,this.indentStr=gt(n.indent,n.indentChar)},toString:function(){return this.process(this.ast,this),this.string},process:function(t){if(t.type===an.FRAGMENT){if("html"===t.syntax)return this.write(""),void new ot(this).process(t.nodes);t=t.nodes}if(Jt(t))for(var n=t.length,e=-1;++e<n;)0!==e&&this.newline(),this.processNode(t[e]);else this.processNode(t)},processNode:function(t){var n,e=this;if(Xt(t.stringify))null!=(n=t.stringify(e))&&e.write(n);else if(Zt(t.content))e.write(c(t.content));else if(Xt(t.content))e.write(c(t.content()));else if(t.type===an.FRAGMENT)this.process(t);else if(this.processHead(t),yt(t))e.print(";");else{if(function(t){t=t.nodes;if(null==t)return 1;var n="number"==typeof t.length;if(n&&1<t.length)return;n=n?t[0]:t;return null==n.stringify&&n.type!==an.FRAGMENT}(t))return e.openBlock(">"),e.processNode(Jt((n=t).nodes)?n.nodes[0]:n.nodes),void e.closeBlock(null);e.openBlock("{"),e.process(t.nodes),e.closeBlock("}")}},processHead:function(t){var n,e,r="",i=t.attr;if(null!=i)for(var o in n=bt(i.id),e=bt(i.class),null!=(n=null!=n&&-1!==n.indexOf(" ")?null:n)&&(r+="#"+n),null!=e&&(r+=function(t){if(-1===t.indexOf("["))return"."+t.trim().replace(/\s+/g,".");var n="",e=t.length,r=-1;for(;++r<e;){for(var i=r=$(t,r,e);r<e;r++)if(91===t.charCodeAt(r)&&(r=Et(t,r+1,e,91,93)),t.charCodeAt(r)<33)break;n+="."+t.substring(i,r)}return n}(e)),i)"id"===o&&null!=n||"class"===o&&null!=e||null!=(l=i[o])&&(r+=" "+o,l!==o&&(Xt(l)&&(l=l()),r+="="+(l=!Zt(l)||!1!==this.minify&&""!==l&&!/[^\w_$\-\.]/.test(l)?l:c(l))));var l,s,u,a=t.props;if(null!=a)for(var o in a)null!=(l=a[o])&&(r+=" ["+o,Xt(l)&&(l=l()),r+="] = "+(l=!Zt(l)||!1!==this.minify&&!/[^\w_$\-\.]/.test(l)?l:c(l)));!1==(s=t,u=e,(null!=n||null!=u)&&"div"===s.tagName)&&(r=t.tagName+r),null!=(u=t.expression)&&("function"==typeof u&&(u=u()),!1===this.minify&&(r+=" "),r+="("+u+")"),!1===this.minify&&(r=gt(this.indent,this.indentStr)+r),this.print(r)},newline:function(){this.format("\n")},openBlock:function(t){this.indent++,!1===this.minify?this.string+=" "+t+"\n":this.string+=t},closeBlock:function(t){this.indent--,null!=t&&(this.newline(),this.write(t))},write:function(t){var n;!0===this.minify?this.string+=t:(n=gt(this.indent,this.indentStr),this.string+=t.replace(/^/gm,n))},print:function(t){this.string+=t},format:function(t){!1===this.minify&&(this.string+=t)},printArgs:function(t){if(null!=t&&0!==t.length)for(var n=t.length,e=-1;++e<n;){0<e&&(this.print(","),this.format(" "));var r=t[e];this.print(r.prop),null!=r.type&&(this.print(":"),this.format(" "),this.print(r.type))}}}),ot=ln({stream:null,constructor:function(t){this.stream=t},process:function(t){if(t.type===an.FRAGMENT){if("html"!==t.syntax){for(var n=0,e=t;null!=e;)e.type!==an.FRAGMENT&&n++,e=e.parent;var r=this.stream;return r.indent++,r.print("<mask>\n"),r.indent+=n,r.process(t),r.print("\n"),r.indent--,r.write("</mask>"),void(r.indent-=n)}t=t.nodes}if(Jt(t))for(var i=t.length,o=-1;++o<i;)this.processNode(t[o]);else this.processNode(t)},processNode:function(t){var n,e=this.stream;if(Xt(t.stringify))null!=(n=t.stringify(e))&&(e.print("<mask>"),e.write(n),e.print("</mask>"));else if(Zt(t.content))e.print(t.content);else if(Xt(t.content))e.print(t.content());else if(t.type===an.FRAGMENT)this.process(t);else{if(e.print("<"+t.tagName),this.processAttr(t),yt(t))return tt(t)?void e.print(">"):nt(t)?void e.print("/>"):void e.print("></"+t.tagName+">");e.print(">"),this.process(t.nodes),e.print("</"+t.tagName+">")}},processAttr:function(t){var n=this.stream,e="",r=t.attr;if(null!=r)for(var i in r){var o=r[i];null!=o&&(e+=" "+i,o!==i&&(Xt(o)&&(o=o()),e+="="+(o=!Zt(o)||!1!==n.minify&&!/[^\w_$\-\.]/.test(o)?o:c(o))))}t=t.expression;null!=t&&(e+=" expression="+c(t="function"==typeof t?t():t)),""!==e&&n.print(e)}}),et=/^(!doctype)$/i,rt=/^(area|base|br|col|embed|hr|img|input|keygen|link|meta|param|source|track|wbr)$/,tt=function(t){return et.test(t.tagName)},nt=function(t){return rt.test(t.tagName)},function(){var r,n,t=this&&this.__extends||(r=function(t,n){return(r=Object.setPrototypeOf||{__proto__:[]}instanceof Array&&function(t,n){t.__proto__=n}||function(t,n){for(var e in n)Object.prototype.hasOwnProperty.call(n,e)&&(t[e]=n[e])})(t,n)},function(t,n){if("function"!=typeof n&&null!==n)throw new TypeError("Class extends value "+String(n)+" is not a constructor or null");function e(){this.constructor=t}r(t,n),t.prototype=null===n?Object.create(n):(e.prototype=n.prototype,new e)}),p=(Ct.style=i("style",{transform:function(t,n,e){return null!=n.self?(n=e.attr.style,e.attr.style=vn((n||"")+t),null):t}}.transform),Ct.script=i("script"),n=an.Node,t(e,n),e.prototype.stringify=function(t){t.processHead(this);var n=this.content;null==n?t.print(";"):(Xt(n)&&(n=n()),t.openBlock("{"),t.print(n),t.closeBlock("}"))},e);function e(){var t=null!==n&&n.apply(this,arguments)||this;return t.content=null,t.id=null,t}var h=0,d="_cm_";function i(c,f){return function(t,n,e,r){for(var i,o,l,s,u=n;n<e&&123!==(l=t.charCodeAt(n))&&59!==l&&62!==l;)n++;for(s in i=y(t,u,n))i[s]=vn(i[s]);if(62===l){var u=$(t,n+1,e),u=t.charCodeAt(u);if(34!==u&&39!==u)return(u=new an.Node(c,r)).attr=i,[u,n,10]}if(u=n,123===l||62===l){if(n++,123===l&&(u=Et(t,n,e,123,125),o=t.substring(n,u)),62===l){var a=q(t,n,e);if(null==a)return null;u=a[1],o=a[0],--u}if(null!=f&&null==(o=f(o,i,r)))return[null,u+1];o=function(t,n){t=Dt.preprocessor[t];if(null==t)return n;t=t(n);return null!=t?t:(un("Preprocessor must return a string"),n)}(c,o),"script"!==c&&(o=vn(o))}a=new p(c,r);return a.content=o,a.attr=i,a.id=d+ ++h,[a,u+1,0]}}}(),xt("define"),xt("let"),lt=Tt("$name","? ?(($$arguments[$$name<token>?(? :? $$type<accessor>)](,)))?(as $$as(*()))?(extends $$extends[$$compo<accessor>](,))","{"),st=ln(an.Node,{as:null,name:null,extends:null,arguments:null,stringify:function(t){var n=this.extends,e=this.arguments,r=this.as,i="",e=(null!=e&&0!==e.length&&(i=(i+=" (")+wt(e,kt)+")"),null!=r&&0!==r.length&&(i+=" as ("+r+")"),null!=n&&0!==n.length&&(i=(i+=" extends ")+wt(n,_t)),this.tagName+" "+this.name+i);t.write(e),t.openBlock("{"),t.process(this.nodes),t.closeBlock("}")}}),Ct[h="import"]=function(t,n,e,r){var i={exports:null,alias:null,path:null,namespace:null,async:null,link:null,mode:null,moduleType:null,contentType:null,attr:null},t=ut(t,n,e,i);return[new ct(r,i),t,0]},At[h]=function(t){if("imports"===t.tagName)return null;var n=new at("imports",t);return t.appendChild(n),n},d="static",ut=Tt("?($$async(async|sync) )",['"$path"','from |("$path"$$namespace<accessor>)','* as $alias from |("$path"$$namespace<accessor>)','$$exports[$name?(as $alias)](,) from |("$path"$$namespace<accessor>)'],"?(is $$flags{link:dynamic|static;contentType:mask|script|style|json|text;mode:client|server|both})","?(as $moduleType)",'?(($$attr[$key? =? "$value"]( )))'),at=ln(an.Node,{stringify:function(t){t.process(this.nodes)}}),ct=ln({type:an.COMPONENT,tagName:h,contentType:null,moduleType:null,namespace:null,exports:null,alias:null,async:null,path:null,link:null,mode:null,constructor:function(t,n){this.path=n.path,this.alias=n.alias,this.async=n.async,this.exports=n.exports,this.namespace=n.namespace,this.moduleType=n.moduleType,this.contentType=n.contentType,this.attr=null==n.attr?null:this.toObject(n.attr),this.link=n.link||d,this.mode=n.mode||"both",this.parent=t,this.attributes=n.attributes},stringify:function(){var t=" from ",n=h,e=this.contentType,r=this.link,i=this.mode;if(null!=this.path&&(t+="'"+this.path+"'"),null!=this.namespace&&(t+=this.namespace),null==e&&r===d&&"both"===i||(t+=" is",null!=e&&(t+=" "+e),r!==d&&(t+=" "+r),"both"!==i&&(t+=" "+i)),null!=this.moduleType&&(t+=" as "+this.moduleType),null!=this.async&&(n+=" "+this.async),null!=this.attr){var o,l="(";for(o in this.attr)"("!==l&&(l+=" "),l+=o+"='"+this.attr[o]+"'";t+=" "+(l+=")")}if(t+=";",null!=this.alias)return n+" * as "+this.alias+t;if(null==this.exports)return n+t;for(var s,u=this.exports,a="",c=u.length,f=-1;++f<c;)a+=(s=u[f]).name,s.alias&&(a+=" as "+s.alias),f!==c-1&&(a+=", ");return n+" "+a+t},toObject:function(t){for(var n={},e=t.length;-1<--e;)n[t[e].key]=t[e].value;return n}}),Ct.var=function(t,n,e,r){for(var i,o,l,s=new ft("var",r),u=1;;)if(n<e&&(o=t.charCodeAt(n))<33)n++;else if(1===u)n=M(t,i=n,e),l=t.substring(i,n),u=2;else if(2===u){if(61!==o)return Ce("Assignment expected",t,n,o,"var"),[s,n];u=3,n++}else if(3===u){switch(i=n,n++,o){case 123:case 91:n=Et(t,n,e,o,o+2);break;case 39:case 34:n=k(t,n,e,39===o?"'":'"');break;default:for(;n<e;)if(91===(o=t.charCodeAt(n))||40===o)n=Et(t,n+1,e,o,91===o?93:41);else{if(44===o||59===o)break;n++}n--}n++,s.attr[l]=t.substring(i,n),u=4}else if(4===u){if(44!==o)break;u=1,n++}return[s,n,0]},ft=ln(an.Node,{stringify:function(){var t,n=this.attr,e="var ";for(t in n)"var "!==e&&(e+=","),e+=t+"="+n[t];return e+";"},getObject:function(t,n,e){var r,i={},o=this.attr;for(r in o)i[r]=cn(o[r],t,n,e);return i}})}(),!function(){ze=function(t,n,e,r,i){null!=e&&e.constructor===Ue||(e=new Ue(e));var o=t;return"string"==typeof t&&(o=s.call(l,t)?l[t]:l[t]=dn(t,e.filename)),Rt(o,n,e,r,i)},qe=function(t,n,e,r,i){null!=e&&e.constructor===Ue||(e=new Ue(e)),null==i&&(i=new pn);var o=ze(t,n,e,r,i),l=new tn;return!0===e.async?e.done(function(){l.resolve(o,i)}):l.resolve(o,i),l},o=function(t){0===arguments.length?l={}:delete l[t]};var l={}}(),!function(){var l,o,u,a,s,i,c,f,p,h,n,d,e,v,y,r,m,b,x,w,_,g,t,k,N,C,E;function O(t,n){return t===n?(v=!0,0):1}function A(t,n,e){t[n]=e}function S(t){var r={};return t.split(";").forEach(function(t){var n,e;""!==t&&(n=t.indexOf(":"),e=t.substring(0,n).trim(),t=t.substring(n+1).trim(),r[e]=t)}),r}function T(t){var n,e="";for(n in t)e+=n+":"+t[n]+";";return e}function j(t,n){return t+":"+n+";"}function I(t){t=t.attr.class;return"string"==typeof t?t:""}function M(t,n){return-1!==(" "+I(t)+" ").indexOf(" "+n+" ")}function $(t,n){t.attr.class=(I(t)+" "+n).trim()}function R(t,n){t.attr.class=(" "+I(t)+" ").replace(" "+n+" ","").trim()}n=function(t,n){if(!1===Jt(t))n(t);else for(var e=t.length,r=-1;++r<e;)n(t[r],r)},v=!(d=function(t){if(v=!1,t.sort(O),!1===v)return t;for(var n=[],e=0,r=0,i=t.length-1;e<i;)t[e++]===t[e]&&(n[r++]=e);for(;r--;)t.splice(n[r],1);return t}),f=function(t,n,e){null==t&&un("selector is null for the type",n);var r,i,o,l=typeof t;if("object"==l||"function"==l)return t;for(var s,u,a,c,f,p=0,h=t.length,d="up"===e?b:n===an.SET?x:w;p<h;)if((s=t.charCodeAt(p))<33)p++;else if(62===s)null==a?c=a={selector:"__scope__",nextKey:d,filters:null,next:{type:"children",matcher:null}}:a.next={type:"children",matcher:null},f=a,a=null,p++;else{if(u=function(t,n,e){var r,i=!1,o=!1;for(;n<e&&(34!==(r=t.charCodeAt(n))&&39!==r||(i=!i),92===r&&(o=!o),!(46===r||35===r||91===r||93===r||62===r||r<33)||!0===i||!0===o);)n++;return n}(t,p+1,h),46===s)r="class",i=_,o=function(n){return function(t){return function t(n,e,r){if("string"!=typeof n)return!1;null==r&&(r=0);r=n.indexOf(e,r);if(-1===r)return!1;if(0<r&&32<n.charCodeAt(r-1))return t(n,e,r+1);var i=n.length,o=e.length;if(r<i-o&&32<n.charCodeAt(r+o))return t(n,e,r+1);return!0}(t,n)}}(t.substring(p+1,u));else if(35===s)r="id",i=_,o=t.substring(p+1,u);else if(91===s)-1===(m=t.indexOf("=",p))&&console.error('Attribute Selector: should contain "="'),i=_,r=t.substring(p+1,m),s=t.charCodeAt(m+1),o=t.substring(m+(m=34===s||39===s?2:1),u-m+1),u++;else{if(58===s&&58===t.charCodeAt(p+1)){p+=2;for(var v,m=p;97<=(s=t.charCodeAt(p))&&s<=122&&++p<h;);if(g=t.substring(m,p),40===s){for(m=++p;41!==(s=t.charCodeAt(p))&&++p<h;);v=t.substring(m,p),p++}var g=y(g,v);null==a&&(a={selector:"*",nextKey:d}),null==c&&(c=a),null==a.filters&&(a.filters=[]),a.filters.push(g);continue}null!=a&&(a.next={type:"any",matcher:null},f=a,a=null),i=null,r=n===an.SET?"tagName":"compoName",o=t.substring(p,u)}p=u,null==a?(a={key:r,prop:i,selector:o,nextKey:d,filters:null},null==c&&(c=a),null!=f&&(f.next.matcher=a)):(null==a.filters&&(a.filters=[]),a.filters.push({key:r,selector:o,prop:i}))}return f&&f.next&&(f.next.matcher=a),c},p=function(t,n,e){if("string"==typeof n&&(null==e&&(e=an[t.compoName?"CONTROLLER":"SET"]),n=f(n,e)),"function"==typeof n)return n(t);var r=n.prop?t[n.prop]:t,i=!1;if(null==r)return!1;if("*"===n.selector?i=!0:"function"==typeof n.selector?i=n.selector(r[n.key]):null!=n.selector.test?n.selector.test(r[n.key])&&(i=!0):r[n.key]===n.selector&&(i=!0),!0===i&&null!=n.filters)for(var o,l=0,s=n.filters.length;l<s;l++)if("function"==typeof(o=n.filters[l])){if(!1===(i=o(t,e)))return!1}else if(!1===p(t,o,e))return!1;return i},h=function(t){return t.type===an.SET?x:w},b="parent",x="nodes",w="components",_="attr",y=function(t,n){var e=r[t];if(void 0!==e)return e;e=m[t];if(void 0!==e)return e(n);throw new Error("Uknown pseudo selector:"+t)},r={text:function(t){return t.type===an.TEXTNODE},node:function(t){return t.type===an.NODE}},m={not:function(e){return function(t,n){return!p(t,e,n)}}},u=function(t,e){if(null==e)return t;var r=[];return n(t,function(t,n){p(t,e)&&r.push(t)}),r},a=function(t,e,r,i){return null==t||(null==r&&(r=[]),null==i&&("__scope__"===e.selector?(i=!1,e=e.next.matcher):i=!0),n(t,function(t){if(!1===p(t,e))null==e.next&&!1!==i&&a(t[e.nextKey],e,r,i);else{if(null==e.next)return r.push(t),void(!0===i&&a(t[e.nextKey],e,r,i));var n=e.next;i="children"!==n.type,a(t[e.nextKey],n.matcher,r,i)}})),r},s=function(t,n){var e=on(t),r=t.attr,i=(null!=r&&(e.attr=on(r)),t.nodes);if(null!=i)if(!1===Jt(i))e.nodes=[s(i)];else{e.nodes=[];for(var o=i.length,l=0;l<o;l++)e.nodes[l]=s(i[l])}return e},i=function(t){for(var n,e=t;null!=e;)e=(n=e).nodes&&e.nodes[0];return n},c=function(t,n,e,r){if(an.TEXTNODE===t.type)return Xt(t.content)?t.content("node",n,e,null,r):t.content;var i="";if(null!=t.nodes)for(var o,l=0,s=t.nodes.length;l<s;l++)o=t.nodes[l],i+=c(o,n,e,r);return i},l=ze,g=vn,o=function(t){return"string"!=typeof t?t:g(t)},e={type:an.SET,length:0,components:null,add:function(t){if("string"==typeof t&&(t=dn(t)),Jt(t)){for(r=0,i=t.length;r<i;r++)this.add(t[r]);return this}var n=(t="function"==typeof t&&null!=t.prototype.type?{controller:t,type:an.COMPONENT}:t).type;if(n===an.FRAGMENT){for(var e=t.nodes,r=0,i=e.length;r<i;)this[this.length++]=e[r++];return this}if(n===an.CONTROLLER){if(null!=t.nodes&&t.nodes.length)for(r=t.nodes.length;0!==r;)t.nodes[--r].parent=t;null!=t.$&&(this.type=an.CONTROLLER)}return this[this.length++]=t,this},toArray:function(){return qt.call(this)},render:function(t,n,e,r){if(this.components=[],1===this.length)return l(this[0],t,n,e,r||this);null==e&&(e=Wt.createDocumentFragment());for(var i=0,o=this.length;i<o;i++)l(this[i],t,n,e,r||this);return e},prevObject:null,end:function(){return this.prevObject||this},pushStack:function(t){t=Lt(t);return t.prevObject=this,t},controllers:function(){return null==this.components&&console.warn("Set was not rendered"),this.pushStack(this.components||[])},mask:function(t){return 0!==arguments.length?this.empty().append(t):We(this)},text:function(t,n,e){if("string"==typeof t&&1===arguments.length){for(var r=[new an.TextNode(t)],i=0,o=this.length;i<o;i++)this[i].nodes=r;return this}for(var l="",i=0,o=this.length;i<o;i++)l+=c(this[i],t,n,e);return l}},tt(["append","prepend"],function(u){e[u]=function(t){for(var n=Lt(t),e=0,r=this.length;e<r;e++){for(var i,o=this[e],l=0,s=(i=n.toArray()).length;l<s;l++)i[l].parent=o;null==o.nodes?o.nodes=i:o.nodes="append"===u?o.nodes.concat(i):i.concat(o.nodes)}return this}}),tt(["appendTo"],function(t){e[t]=function(t,n,e,r){return null==r&&(r=this),null!=t.nodeType&&"function"==typeof t.appendChild?(t.appendChild(this.render(n,e,null,r)),pn.signal.emitIn(r,"domInsert")):Lt(t).append(this),this}}),t={removeAttr:function(n){return zt(this,function(t){t.attr[n]=null})},attr:function(n,e){if(1===arguments.length&&Zt(n))return 0!==this.length?this[0].attr[n]:null;function r(t,n,e){t.attr[n]=o(e)}var i=Zt(n)?r:function(t,n){for(var e in n)r(t,e,n[e])};return zt(this,function(t){i(t,n,e)})},prop:function(n,e){return 1===arguments.length?(0!==this.length?this[0]:this[0].attr)[n]:zt(this,function(t){t[n]=e})},removeProp:function(n){return zt(this,function(t){t.attr[n]=null,t[n]=null})},tag:function(n){return 0===arguments.length?this[0]&&this[0].tagName:zt(this,function(t){t.tagName=n})},css:function(e,r){if(arguments.length<=1&&"string"==typeof e){if(null==this.length)return null;var t=this[0].attr.style;if(null==t)return null;t=S(t);return null==e?t:t[e]}if(null==e)return this;var i="object"==typeof e?T:j,o="object"==typeof e?rn:A;return zt(this,function(t){var n=t.attr.style;null==n?t.attr.style=i(e,r):(n=S(n),o(n,e,r),t.attr.style=T(n))})}},k={hasClass:function(n){return ue(this,function(t){return M(t,n)})}},N={add:function(t,n){!1===M(t,n)&&$(t,n)},remove:function(t,n){!0===M(t,n)&&R(t,n)},toggle:function(t,n){(!0===M(t,n)?R:$)(t,n)}},tt(["add","remove","toggle"],function(t){var e=N[t];k[t+"Class"]=function(n){return zt(this,function(t){e(t,n)})}}),C={clone:function(){return Lt(se(this,s))},wrap:function(t){var r=Lt(t);if(0===r.length)return sn("Not valid wrapper",t),this;t=se(this,function(t){var n,e=r.clone()[0];return i(e).nodes=[t],null!=t.parent&&-1!==(n=oe(t.parent.nodes,t))&&t.parent.nodes.splice(n,1,e),e});return Lt(t)},wrapAll:function(t){var n=Lt(t);return 0===n.length?(un("Not valid wrapper",t),this):(this.parent().mask(n),i(n[0]).nodes=this.toArray(),this.pushStack(n))}},tt(["empty","remove"],function(t){C[t]=function(){return zt(this,n[t])};var n={remove:function(t){null!=t.parent&&le(t.parent.nodes,t)},empty:function(t){t.nodes=null}}}),E={each:function(t,n){for(var e=0;e<this.length;e++)t.call(n||this,this[e],e);return this},map:function(t,n){for(var e=[],r=0;r<this.length;r++)e.push(t.call(n||this,this[r],r));return this.pushStack(e)},eq:function(t){return-1===t?this.slice(t):this.slice(t,t+1)},get:function(t){return t<0?this[this.length-t]:this[t]},slice:function(){return this.pushStack(Array.prototype.slice.apply(this,arguments))}},tt(["filter","children","closest","parent","find","first","last"],function(s){E[s]=function(t){var n=[],e=null==t?null:f(t,this.type,"closest"===s?"up":"down");switch(s){case"filter":return Lt(u(this,e));case"children":for(var r=h(this),i=0;i<this.length;i++){var o,l=(o=this[i])[r];null!=l&&(n=n.concat(null==e?l:u(l,e)))}break;case"parent":for(i=0;i<this.length;i++)!(o=this[i].parent)||o.type===an.FRAGMENT||e&&p(o,e)||n.push(o);d(n);break;case"closest":case"find":if(null==e)break;for(i=0;i<this.length;i++)a(this[i][e.nextKey],e,n);break;case"first":case"last":for(i=0;i<this.length;i++)if(o=this["first"===s?i:this.length-i-1],null==e||p(o,e)){n[0]=o;break}}return this.pushStack(n)}}),P(e,t,k,C,E,{constructor:Lt=function(t){return this instanceof Lt==!1?new Lt(t):null==t?this:t.type===an.SET?t:this.add(t)}}),Lt.prototype=e}(),!function(){I=function(t){for(var n in t)return n;return null},Ke=function(t,n,e,r,i){if("string"==typeof t&&(t=dn(t)),"string"==typeof n&&(n=dn(n)),null==t||Jt(t)&&0===t.length)return n;n=S(n,n,new j(null,n,r)),r=w(t,n,e),null!=i&&(i.placeholders=n),t=n.$extra;return null!=t&&0!==t.length?(Qt(r)?r:[r]).concat(t):r};var f,e,a="@else",g="@if",y="@each",b="@placeholder",x=an.NODE,u=an.TEXTNODE,o=an.FRAGMENT,l=an.STATEMENT,s=an.COMPONENT,c=an.DECORATOR;function w(t,n,e,r){if(null==t)return null;var i;if(Qt(t))i=p;else switch(t.type){case u:i=m;break;case c:i=k;break;case x:case l:i=v;break;case o:i=h;break;case s:i=d}return void 0!==i?i(t,n,e,r):(sn("Unknown type",t.type),null)}function p(t,n,e,r){if(null==t)return null;for(var i,o,l=[],s=t.length,u=-1;++u<s;){if((o=t[u]).tagName===a){if(null!=i)continue;if(o.expression&&!T(o.expression,n,e))continue;i=w(t[u].nodes,n,e,r)}else i=w(o,n,e,r);O(l,i)}return l}function h(t,n,e,r){var i=new an.Fragment;return i.parent=r,i.nodes=p(t.nodes,n,e,i),i}function d(t,n,e,r){if(null==t.nodes)return t;var i=new an.Component;return rn(i,t),i.nodes=w(i.nodes,n,e,r),i}function v(t,n,e,r){var i=t.tagName;if(64!==i.charCodeAt(0))return _(t,n,e,r);n.$isEmpty=!1;var o=r&&null!=n.$compos[r.tagName];if(o&&!1==(null==t.nodes||0===t.nodes.length))return _(t,n,e,r);var l=t.attr.id;if(i===b&&null==l){if(null!=e)if(null!=(v=e.tagName)&&64===e.tagName.charCodeAt(0))return e.nodes;l="$root",n.$extra=null}if(y===i){var s,u=n.$getNode(t.expression);if(null==u)return null==t.attr.optional&&Mt("No template node: @"+t.expression,t),null;if(!1===Qt(u))return w(t.nodes,S((s=u).nodes,s.nodes,new j(n)),s,r);for(var a=new an.Fragment,c=u.length,f=-1;++f<c;)s=u[f],O(a,w(t.nodes,S(s,s,new j(n)),s,r));return a}if(g===i)return T(t.expression,n,e)?w(t.nodes,n,e,r):null;null==l&&(l=i.substring(1));i=n.$getNode(l,t.expression);if(null==i)return!0===n.opts.extending||o?t:null;if(i.parent)for(var l=r,o=i.parent,p=l,h=o;null!=p&&null!=h;){for(var d in h.tagName&&(p.tagName=h.tagName),h.expression&&(p.expression=h.expression),h.attr)p.attr[d]=h.attr[d];p=p.parent,h=h.parent}var v,m,l=i.nodes;if(void 0!==t.attr.as&&(v=t.attr.as,(m={type:x,tagName:v,attr:function(t,n,e,r){if(null==t||null==n)return t||n;var i,o=N(t,e,r);for(i in n)o[i]=C(n[i],e,r);return o}(t.attr,i.attr,n,e),parent:r,nodes:l}).attr.as=null),null==t.nodes)return w(m||l,n,e,r);o=w(t.nodes,S(l,l,new j(n)),i,m||r);return null!=m?(m.nodes=o,m):o}function _(t,n,e,r){var i,o,l=t.tagName||t.compoName,s=!0;switch(l){case":template":var u=C(t.attr.id,n,e);return J.register(u,t.nodes),null;case":import":u=C(t.attr.id,n,e);return w(J.resolve(t,u),n,e,r);case"function":case"define":case"let":case"var":case"import":case"script":case"style":case"slot":case"event":case"await":return t;case"include":if(l=C(l=null==(l=t.attr.id)?I(t.attr):l,n,e),null!=(i=H(l,e)))return u=(o=i.prototype).template||o.nodes,n.$isEmpty=!1,w(u,S(t.nodes,t.nodes,new j(n,t.nodes)),e,r);break;default:null!=(i=H(l,e))&&(o=(n.$compos[l]=i).prototype)&&null!=o.meta&&"merge"!==o.meta.template&&(s=!1)}c=r,p=n,f=e;var a,c,f,p={type:(a=t).type,tagName:a.tagName,attr:N(a.attr,p,f),props:null==a.props?null:N(a.props,p,f),expression:C(a.expression,p,f),controller:a.controller,parent:a.parent||c,nodes:a.nodes,sourceIndex:a.sourceIndex};return!0===s&&p.nodes&&(p.nodes=w(t.nodes,n,e,p)),p}function m(t,n,e,r){return{type:t.type,content:C(t.content,n,e),parent:t.parent||r,sourceIndex:t.sourceIndex}}function k(t,n,e,r){r=new an.DecoratorNode(t.expression,r||t.parent);return r.sourceIndex=t.sourceIndex,r}function N(t,n,e){var r,i=D(t);for(r in i){var o=i[r];if(null!=o)if("@[...attr]"===r){var l,s=(e.node||e).attr;for(l in s){var u=s[l];if("class"===l){var a=i[l];if(null!=a){var c=!1;Xt(a)&&(c=!0,a=a()),Xt(u)&&(c=!0,u=u()),a+=" "+u,i[l]=c?vn(a):a;continue}}i[l]=u}i[r]=null}else i[r]=C(o,n,e)}return i}function C(t,n,e){var r=-1,i=!1,o=t;if("function"==typeof t&&(i=!0,o=t()),"string"!=typeof o||-1===(r=o.indexOf("@")))return t;null!=n&&(n.$isEmpty=!1);for(var l,s=o.substring(0,r),u=o.length,a=91===o.charCodeAt(r+1),c=-1;r<u;){if(c=r,!0==a)-1===(r=Et(o,r+2,u,91,93))&&(r=u),c+=2;else for(;r<u&&(36===(l=o.charCodeAt(++r))||95===l||46===l||48<=l&&l<=57||65<=l&&l<=90||97<=l&&l<=122););var f=o.substring(c,r),p=(a?T:E)(f,n,e);null!=p?(Xt(p)&&(i=!0,p=p()),s+=p):!0!==n.opts.extending&&!1!=a||(s+=a?"@["+f+"]":f),c=a?r+1:r,-1===(r=o.indexOf("@",r))&&(r=u),s+=o.substring(c,r)}return i?vn(s):s}function E(t,n,e){var r=t.indexOf(".");if(-1===r)return sn("Merge templates. Accessing node",t),null;var i=t.substring(0,r),o=i.substring(1),t=t.substring(r+1),r=null;if(null!=e){if("@attr"===i){for(var l=e,s=n,u=t,a=l.attr&&l.attr[u],c=s;null==a&&null!=c;)a=c.attr&&c.attr[u],c=c.parent;return a}if("@counter"===i)return f(t);i===e.tagName&&(r=e)}return null==(r=null==r?n.$getNode(o):r)?null:nn(r,t)}function O(t,n){var e;if(null!=n)if("function"==typeof n.concat)for(var r=n.length,i=0;i<r;i++)O(t,n[i]);else n.type===o?O(t,n.nodes):"function"==typeof t.appendChild?t.appendChild(n):(0<(e=t.length)&&(t[e-1].nextSibling=n),t.push(n))}e={},f=function(t){var n=e[t]||0;return e[t]=++n};var A=" else placeholder each attr if parent scope";function S(t,n,e){if(null==n)return e;if(Qt(n)){for(var r=n.length,i=-1;++i<r;)S(n===t?n[i]:t,n[i],e);return e}var o=n.type;if(o===u)return e;if(o===x){var l,o=n.tagName;if(null!=o&&64===o.charCodeAt(0))return e.$count++,o=o.substring(1),-1!==A.indexOf(" "+o+" ")&&un("MaskMerge. Reserved Name",o),l={tagName:n.tagName,parent:function(t,n){if(n===t)return null;var e,r,i=n.parent;for(;;){if(null==i)break;if(i===t&&t.type!==x)break;var o={type:i.type,tagName:i.tagName,attr:i.attr,controller:i.controller,expression:i.expression,nodes:null,parent:null};e=null==r?r=o:e.parent=o,i=i.parent}return r}(t,n),nodes:n.nodes,attr:n.attr,expression:n.expression,type:n.type},null==e[o]?e[o]=l:(s=e[o],Qt(s)?s.push(l):e[o]=[s,l]),e}var o=e.$count,s=S(t,n.nodes,e);return t===n&&o===e.$count&&e.$extra.push(t),s}function T(t,n,e){return null!=e&&(n.attr=e.attr),cn(t,n,null,n)}function j(t,n,e){var r=null;null!=n&&((r=new an.Node(b)).nodes=n),(this.scope=this).parent=t,this.$root=r||t&&t.$root,this.$extra=[],this.$compos={},null!=e?this.opts=e:null!=t&&(this.opts=t.opts)}j.prototype={opts:{extending:!1},parent:null,attr:null,scope:null,$root:null,$extra:null,$count:0,$isEmpty:!0,$compos:null,$getNode:function(t,n){for(var e,r=this;null!=r&&null==(e=r[t]);)r=r.parent;return e=null!=n&&null!=e?{nodes:Lt(e.nodes).filter(n)}:e}}}(),!function(){var l={};J={get:function(t){return l[t]},resolve:function(t,n){var e=l[n];if(null!=e)return e;for(var r,i=":template[id="+n+"]",o=t.parent;null!=o;){if(null!=(r=Lt(o.nodes).filter(i).get(0)))return r.nodes;o=o.parent}return sn("Template was not found",n),null},register:function(t,n){null==t?sn("`:template` must define the `id` attr"):l[t]=n}},It(":template",{render:function(){J.register(this.attr.id,this.nodes)}}),It(":import",{renderStart:function(){var t=this.attr.id;null==t?un("`:import` shoud reference the template via id attr"):this.nodes=J.resolve(this,t)}}),Z.include={render:function(t,n,e,r,i,o){var l,s=I(t.attr),u=H(s,i);null!=u?null!=(l=u.prototype.template||u.prototype.nodes)&&(l=Ke(l,t.nodes)):l=J.get(s),null!=l&&Rt(l,n,e,r,i,o)}},It("layout:master",{meta:{mode:"server"},render:function(){var t=this.attr.id||I(this.attr);J.register(t,this.nodes)}}),It("layout:view",{meta:{mode:"server"},render:function(t,n,e,r,i){var o=J.get(this.attr.master),o=Ke(o,this.nodes,null,{extending:!0});Rt(o,t,n,e,r,i)}})}(),!function(){var o,c,t,s,u,l,a,e,r,f,p,h,d,n;function v(s,u,a,c){return function(t,n,e,r,i,o){var l;null!=u&&null!=(l=u.call(s,t,n,e,r,i,o))&&("tagName"in l?(console.warn("@obsolete: Before FN in decorator should return compound object with node?, container?, controller?, model? properties"),t=l):(l.model&&(n=l.model),l.node&&(t=l.node),l.container&&(r=l.container),l.controller&&(i=l.controller))),c(t,n,e,r,i,o=null==o?[]:o),null!=a&&a.call(s,o[o.length-1],n,i)}}function i(t){var n=t,t=n.tagName+"_"+n.name;if("let"===n.tagName){for(;null!=(n=n.parent)&&"define"!==n.tagName;);null!=n&&(t=n.tagName+"_"+n.name+"-"+t)}return t}function m(t){for(var n=t.tagName+"_"+t.name,e=t,r=0;null!=(e=e.parent)&&++r<10;){var i=e.tagName;"let"===i||"define"===i?n=e.name+"."+n:0===r&&(n=e.tagName+"_"+n)}return n}function g(t){return"function"===t||"slot"===t||"event"===t||"pipe"===t}function y(l){return function(t,n,e,r,i){var o=t.indexOf("{",n)+1,i=p(0,t,n,o,i),n=(null==i&&Ce("Method head syntax error",t,n),Et(t,o,e,123,125)),e=t.substring(o,n);return[null==i?null:new d(l,i,e,r),n+1,0]}}function b(){this.methodName=null,this.args=null,this.async=null,this.binding=null}function x(t,n){var e,r,i,o,l=n.pipes,s=(null==l&&(l=n.pipes={}),r=t.name,s=(i=/^\s*([\w]+)[:\$]+([\w]+)\s*$/).exec(r),o=s&&s[1],e=s&&s[2],null==s||null==o||null==e?(un("PipeCompo. Invalid name.",r,"Expect",i.toString()),null):[o,e]);null!=s&&(r=s[0],i=s[1],(o=null==(o=n.pipes[r])?l[r]={}:o)[i]=t.fn)}o={},c=function(t,n,e,r){var i=t.expression,r=cn(i,o,null,r);if(null==r)return Mt("Decorator not resolved",t),null;if(-1!==i.indexOf("(")||!0!==r.isFactory)return r;t=r;if(Xt(t))return new t;i=on(t);if(t.hasOwnProperty("constructor")){t=t.constructor.call(i);if(null!=t)return t}return i},t=function(t){var n=t.tagName,t=t.type;return"function"===n||"slot"===n||"event"===n||"pipe"===n?"METHOD":1===(t=1===(t=1!==t&&15!==t||null==$t[n]?t:4)&&null!=Z[n]?15:t)?"NODE":4===t?"COMPO":null},s=function(t,n,e,r,i,o,l,s){for(var u=e,a=n.length;-1!=--a;)u=function(t,n,e,r,i,o,l,s){o=c(n,o,l,s);return null!=o&&t(n,o,e,r,i)||e}(t,n[a],u,r,i,o,l,s);return u},u=function(t,n,e,r,i){var o,l,s,u;return Xt(n)?1<n.length?null==(l=n(r,i,o={value:e}))?r[i]!==e?r[i]:o.value:null==l.value?(Mt("Decorator should return value descriptor",t),e):l.value:n(e)||e:(s=n.beforeInvoke,u=n.afterInvoke,s||u?function(){var t=qt.call(arguments),n=(null!=s&&(n=s.apply(this,t),Qt(n)&&(t=n)),e.apply(this,t));return n=null!=u&&void 0!==(t=u.call(this,n))?t:n}:void Mt("Invalid function decorator",t))},l=function(t,n,e){var r,i,o;if(Xt(n)?i=n:Yt(n)&&(r=n.beforeRender,i=n.afterRender,o=n),r||i)return v(o,r,i,e);Mt("Invalid node decorator",t)},a=function(t,n,e){var r,i,o;if(Xt(n)?r=n:Yt(n)&&(r=n.beforeRender,i=n.afterRender,o=n),r||i)return v(o,r,i,e);Mt("Invalid node decorator",t)},E=function(t){var n=t.tagName,n=("let"===n||"define"===n?i:m)(t),t=r[n];return null!=(t=void 0!==t?++r[n]:t)&&(n+="_"+t),r[n]=1,"\n//# sourceURL="+e+"/controllers/"+n},e=Kt.location&&Kt.location.origin||"dynamic://MaskJS",r={},O=function(t){var n="";if(null==t||0===t.length)return n;for(var e=t.length,r=-1;++r<e;)0<r&&(n+=","),n+=t[r].prop;return n},A=function(t,n){var e=function(t){if(t.importItems)return t.importItems;var n=t;for(;null!=n&&"imports"!==n.tagName;)n=n.parent;return null==n?null:n.importItems}(t);if(null!=e)for(var r=n||[[],[]],i=e.length,o=-1;++o<i;){var l=e[o],s=l.type;"script"!==s&&"data"!==s&&"text"!==s&&"mask"!==s||l.eachExport(u)}function u(t){var n=this.getExport(t);r[0].push(t),r[1].push(n)}},w=function(t,n,e,r){var i,o,l=function(t){if(null==t)return null;var n,e=t.length,r=-1;for(;++r<e;){var i=t[r];if(i.type===an.DECORATOR){var o=r;if(r=ot.goToNode(t,r,e),!1===g((i=t[r]).tagName))continue;i.decorators=qt.call(t,o,r)}!1!==g(i.tagName)&&null==i.fn&&(n=null==n?[]:n).push(i)}return n}(t.nodes);if(null!=l&&0!==l.length)return o=function(t,n){var e="return [\n",r=function(t){var n=t.arguments;if(null==n)return"";var e=n.length,r=-1;if(0===e)return"";var i,o="var ";for(;++r<e;)i=n[r].name,o=o+(i+" = this.model.")+i+(r===e-1?";\n":",\n    ");return o}(t),i=-1,o=n.length;for(;++i<o;){var l=n[i],s=(l.tagName,l.getFnName()),u=l.body,a=l.args;l.flagAsync&&(e+="async "),e=(e+="function "+s+" ("+O(a)+") {\n")+(r+u)+("\n}"+(i===o-1?"":",")+"\n")}return e+="];\n"}(t,l),i=E(t),A(r,r=[[],[]]),t=function(t,n,e){t="function "+t.name.replace(/[:$]/g,"_")+"Controller ("+e.join(",")+") {\n";return t=t+n+"\n}"}(t,o,r[0]),o=Dt.preprocessor.script,o&&(t=o(t)),null!=i&&(t+=i),[t,l,r[1]]},_=function(t,n,e,r){t=w(t,n,e,r);if(null!=t)for(var n=t[0],i=t[1],e=t[2],o=Function("return "+n)().apply(null,e),l=i.length,s=-1;++s<l;){var u=i[s],a=o[s];"constructor"===u.name&&(a=function(t,n){n=n.args;return null!=n?f(n,t):t}(a,u)),u.fn=a}},f=function(n,e){return function(){var t=function(t,n){var e=n[1],r=n[4],i=t.length,o=n.length,l=o<i?i:o,s=new Array(l),u=-1;for(;++u<l;){var a;u<i&&null!=t[u].type?(a=cn(t[u].type,e,null,r),s[u]=Xe.resolve(a)):u<o&&null!=n[u]&&(s[u]=n[u])}return s}(n,qt.call(arguments));return e.apply(this,t)}},k=function(t,n,e){var r=E(t),i=t.getFnName(),o=t.args,l=t.body,s="",t=(t.flagAsync&&(s+="async "),s=(s+="function "+i+" ("+O(o)+") {\n")+l+"\n}",Dt.preprocessor.script);return t&&(s=t(s)),null!=r&&(s+=r),s},C=function(t,n,e){var r=t.fn;if(null!=r)return r;A(e,r=[[],[]]);n=k(t,n,e),e=r[0],r=r[1],e=e.concat(["return "+n]),n=Function.apply(null,e);return t.fn=n.apply(null,r)},h=Tt("?($$flags{async:async;binding:private|public;self:self;static:static})$$methodName<accessor>? (?$$args[$$prop<token>?(? :? $$type<accessor>)](,))? "),d=ln(an.Component.prototype,{name:null,body:null,args:null,types:null,fn:null,flagAsync:!(p=function(t,n,e,r,i){var o=new b;return h(n,e,r,o,!0,i)===e?null:o}),flagPrivate:!1,flagPublic:!1,flagStatic:!1,flagSelf:!1,constructor:function(t,n,e,r){this.tagName=t,this.name=n.methodName,this.args=n.args,this.types=n.types,this.flagSelf="self"===n.self,this.flagAsync="async"===n.async,this.flagStatic="static"===n.static,this.flagPublic="public"===n.binding,this.flagPrivate="private"===n.binding,this.body=e,this.parent=r,this.attributes=n.attributes},getFnSource:function(){return k(this,null,this.parent)},compile:function(t,n){return C(this,t,n)},getFnName:function(){var t=this.tagName,n=this.name;return"event"===t||"pipe"===t?n.replace(/[^\w_$]/g,"_"):n},stringify:function(t){var n=this.tagName+" ";this.flagSelf&&(n+="self "),this.flagAsync&&(n+="async "),this.flagPublic&&(n+="public "),this.flagStatic&&(n+="static "),this.flagPrivate&&(n+="private "),t.write(n+this.name),t.format(" "),t.print("("),t.printArgs(this.args),t.print(")"),t.openBlock("{"),t.print(this.body),t.closeBlock("}")}}),Ct.slot=y("slot"),Ct.pipe=y("pipe"),Ct.event=y("event"),Ct.function=y("function"),n=ln({meta:{serializeNodes:!0},constructor:function(t,n,e,r,i){this.fn=C(t,n,i),this.name=t.name}}),$t.slot=ln(n,{renderEnd:function(){var t=this.parent,n=t.slots;(n=null==n?t.slots={}:n)[this.name]=this.fn}}),$t.pipe=ln(n,{renderEnd:function(){x(this,this.parent)}}),$t.pipe.attach=x,$t.event=ln(n,{renderEnd:function(t,n,e,r,i){this.fn=this.fn.bind(this.parent);var o=this.name,l=null,s=o.indexOf(":");-1!==s&&(l=o.substring(s+1).trim(),o=o.substring(0,s).trim()),pn.Dom.addEventListener(r,o,this.fn,l,i)}}),$t.function=ln(n,{renderEnd:function(){this.parent[this.name]=this.fn}}),N={getSourceForDefine:w,compileForDefine:_,getSourceForNode:k,compileForNode:C},ot={getDecoType:t,define:function(t,n){if(Yt(n)&&((n=ln(n)).isFactory=!0),Xt(n)&&n.isFactory)return o[t]=function(){return new(n.bind.apply(n,[null].concat(qt.call(arguments))))},void(o[t].isFactory=!0);o[t]=n},goToNode:function(t,n,e){for(var r=n;++r<e&&16===t[r].type;);return r===e&&Mt("No node to decorate",t[n]),r},wrapMethodNode:function(t,n,e,r,i){if(n.fn)return n.fn;var o=N.compileForNode(n,e,i);return n.fn=this.wrapMethod(t,o,n,"fn",e,r,i)},wrapMethod:function(t,n,e,r,i,o,l){return s(u,t,n,e,r,i,o,l)},wrapNodeBuilder:function(t,n,e,r,i){return s(l,t,n,null,null,e,r,i)},wrapCompoBuilder:function(t,n,e,r,i){return s(a,t,n,null,null,e,r,i)}}}(),!function(){Xe={resolve:function(t){return u.resolve(t)},setResolver:function(t){u=t},deco:{injectableClass:function(n){return Xt(n)?e(n):function(t){return e(t,n)}}}};var u={resolve:function(t){return"function"==typeof t?new t:t}};function e(t,s){return y(t,function(t,n,e,r,i){var o=[];if(null!=t.expression&&(o=Fe(t.expression,n,e,i,t)),null!=s){null==o&&(o=new Array(s.length));for(var l=0;l<s.length;l++)null!==s[l]&&null==o[l]&&(o[l]=u.resolve(s[l]))}return o})}}(),!function(){function t(){}var k,s,o,u,a,r,i,l,c,n,e;function f(t){var n;this.ids={},this.container=null!=(n=t.ownerDocument.body)?n:t}function p(t,n,e,r,i){var o,l=Wt.createElement(t);for(o in l.textContent=e,n){var s=n[o];null!=s&&l.setAttribute(o,s)}return r&&l.setAttribute("id",r),i.appendChild(l),l}function h(t,n,e,r,i){t.model={};var o,l=t.parent,s=l.scope;for(o in null==s&&(s=l.scope={}),n)t.model[o]=s[o]=!1===e?n[o]:cn(n[o],r,i,l)}Z.log={render:function(t,n,e,r,i){t=Fe(t.expression,n,e,i);t.unshift("Mask::Log"),console.log.apply(console,t)}},It("debugger",{render:function(t,n,e,r){}}),It(":utest",(t.prototype.render=function(t,n,e){e.nodeType===Node.DOCUMENT_FRAGMENT_NODE&&(e=e.childNodes),this.$=$(e)},t)),ae={create:function(t,n,e,r){var i=t.extends;t.arguments;null!=(o=t.as)&&(o=dn(o),l=o.tagName,s=rn(t.attr,o.attr));var o=t.name,o=function(t,n,e,r,i,o,l,s){for(var u=[],a=null,c=rn({tagName:e,compoName:n,template:u,attr:r,location:function(t){for(;null!=t;){if(t.location)return t.location;if(t.resource&&t.resource.location)return t.resource.location;t=t.parent}return null}(o),meta:{template:"merge",arguments:t.arguments,statics:null},constructor:function(){if(null!=a)for(var t=a.length;-1!=--t;){var n=a[t];this[n]=this[n].bind(this)}},renderStart:function(t,n,e){pn.prototype.renderStart.call(this,t,n,e),this.nodes===this.template&&"copy"!==this.meta.template&&(this.nodes=Ke(this.nodes,[],this,null,k),k.placeholders.$isEmpty&&(this.meta.template="copy"))},getHandler:null},s),f=(N.compileForDefine(t,c,l,o),null==i?0:i.length),p=0;p<f;p++){var h=null,d=i[p];if(null!=d){d.type===an.DECORATOR&&(y=p,p=ot.goToNode(i,p,f),h=qt.call(i,y,p),d=i[p]);var v,m,g,y=d.tagName;if("function"===y)"constructor"===y?c.constructor=function(r){return function(){for(var t=qt.call(arguments),n=r.length,e=-1;++e<n;)r[e].apply(this,t)}}([c.constructor,d.fn]):(v=d.fn,c[d.name]=v,null!=d.decorators&&(g=ot.wrapMethod(d.decorators,v,c,d.name,l,null,o),Xt(g)&&(c[d.name]=g)),d.flagSelf&&(a=a||[]).push(d.name),d.flagStatic&&(null==c.meta.statics&&(c.meta.statics={}),c.meta.statics[d.name]=v));else if("slot"===y||"event"===y)"event"===y&&null!=c.tagName?u.push(d):((m=null==(m=c[v=y+"s"])?c[v]={}:m)[d.name]=d.flagPrivate?function(n){return function(t){return null!=t&&null!=t.stopPropagation&&t.stopPropagation(),n.apply(this,arguments),!1}}(d.fn):d.fn,null!=d.decorators&&(g=ot.wrapMethod(d.decorators,d.fn,m,d.name,l,null,o),Xt(g)&&(m[d.name]=g)));else if("pipe"===y)$t.pipe.attach(d,c);else if("define"===y||"let"===y)("define"===y?ae.registerGlobal:ae.registerScoped)(d,l,c);else if("var"===y){var b,x=d.getObject(l,null,o),w=void 0,_=void 0;for(w in x)_=x[w],"meta"===w||"model"===w||"attr"===w||"compos"===w?c[w]=rn(c[w],_):"scope"===w&&Yt(_)?c.scope=rn(c.scope,_):(null==(b=c.scope)&&(c.scope=b={}),b[w]=_,c[w]=_)}else null!=h&&u.push.apply(u,h),u.push(d)}}return c}(t,o,l,s,t.nodes,e,n,r),l=function(t,n,e){var r=[];if(null==t)return r;var i,o=t.length,l=-1;for(;++l<o;){var s;(i=t[l]).compo&&(null!=(s=H(i.compo,e))?r.unshift(s):null==(s=cn(i.compo,n,null,e))?un("Nor component, nor scoped data is resolved:",i.compo):r.unshift(s))}return r}(i,n,e),s=pn.createExt(o,l);return o.meta.statics&&rn(s,o.meta.statics),s},registerGlobal:function(t,n,e,r){n=ae.create(t,n,e,r);It(t.name,n)},registerScoped:function(t,n,e,r){n=ae.create(t,n,e,r);d(e,t.name,n)}},k={placeholders:{$isEmpty:!0}},$t.define=ln({meta:{serializeNodes:!0},constructor:function(t,n,e,r,i){ae.registerGlobal(t,n,i)},render:gn}),$t.let=ln({meta:{serializeNodes:!0},constructor:function(t,n,e,r,i){ae.registerScoped(t,n,i)},render:gn}),It(":html",{meta:{mode:"server:all"},render:function(t,n,e){if(this.html=Lt(this.nodes).text(t,n,this),e.insertAdjacentHTML)e.insertAdjacentHTML("beforeend",this.html);else if(e.ownerDocument){var r,t=Wt.createElement("div");for(t.innerHTML=this.html,r=t.firstChild;null!=r;)e.appendChild(r),r=r.nextSibling}},toHtml:function(){return this.html||""},html:null}),s=function(t,n,e){var r=n.attr;if(null==r.scoped&&null==r[o])return t;if(!1===Zt(t))return Mt("Scoped style can`t have interpolations",n),t;r.scoped=null,r[o]=1;var l,i,r=function(t,n){t="scoped__css__"+t.id;if(n.id)return n.className+=" "+t,"."+t;return n.setAttribute("id",t),"#"+t}(n,e),n=t;return l=r,n=t.replace(u,function(t,n,e){if(-1!==e.indexOf(":host"))return t;for(var r=e.split(","),i=r.length,o=0;o<i;o++)r[o]=l+" "+r[o];return n+(e=r.join(","))+"{"}),i=r,n=n.replace(a,function(t,n,e,r){return n+i+(r||"")+"{"})},o="x-scoped",u=/^([\s]*)([^\{\}]+)\{/gm,a=/^([\s]*):host\s*(\(([^)]+)\))?\s*\{/gm,n=ln(Gt,{meta:{mode:"server"},tagName:null,id:null,body:null,constructor:function(t,n,e,r,i){var o,l=t.content;null==l&&t.nodes&&(l=(o=t.nodes[0]).type===an.TEXTNODE?o.content:Lt(o.nodes).text(n,i)),this.id=t.id,this.body=Xt(l)?l("node",n,e,r,i):l,"style"===this.tagName&&(this.body=s(this.body,t,r))}}),e=ln(n,{render:function(t,n,e){r(n,e).append(this.tagName,this)}}),n=ln(n,{render:function(t,n,e){p(this.tagName,this.attr,this.body,null,e)}}),$t.style=ln(e,{tagName:"style"}),$t.script=ln(n,{tagName:"script"}),l="__contentManager",r=function(t,n){var e;return null==t||j?null!=i?i:i=new c(Wt.body):null!=(e=t[l])?e:t[l]=new c(n)},f.prototype.append=function(t,n){var e=n.id,r=this.ids[e];if(void 0!==r)return r;r=p(t,n.attr,n.body,n.id,this.container),this.ids[e]=r},c=f,$t.var=ln(Gt,{renderStart:function(t,n){h(this,this.attr,!0,t,n)},onRenderStartClient:function(){h(this,this.model,!1)}}),It("svg",{meta:{mode:"server:all"},render:function(t,n,e,r,i){var o,l=Wt.createElementNS("http://www.w3.org/2000/svg","svg");for(o in this.attr)l.setAttribute(o,this.attr[o]);Q(this.nodes,t,n,l,r,i),e.appendChild(l)}})}(),!function(){u=function(){0===O&&(O=E);for(var t,n,e,r,i,o=qt.call(arguments),l=o.length,s=-1;++s<l;)(i=o[s])instanceof Node?e=i:Xt(i)?r=i:Yt(i)&&(null==t?t=i:n=i);null==e&&(e=Wt.body);for(var u=new(r=null==r?Be:r)(null,t=null==t?{}:t,n,e),a=t,c=n,f=e,p=u,h=(p.ID=++Y.id,qt.call(Wt.getElementsByTagName("script"))),d=null,v=!1,m=!1,g=0,y=h.length,b=-1;++b<y;){var x,w=(d=h[b]).getAttribute("type");"text/mask"!==w&&"text/x-mask"!==w||(null==(w=d.getAttribute("data-run"))||"auto"===w&&!1===A(N)||"true"===w&&!1===A(C)||(v=!0,w=new Ue(c),x=Rt(dn(d.textContent),a,w,null,p),!0===w.async&&(g++,w.done(_)),d.parentNode.insertBefore(x,d)))}if(!1===v){if(O===N)return null;sn("No blocks found: <script type='text/mask' data-run='true'>...<\/script>")}function _(){0==--g&&m&&k()}function k(){Xt(p.renderEnd)&&p.renderEnd(f,a),pn.signal.emitIn(p,"domInsert")}return m=!0,0===g&&k(),p},null!=Wt&&Wt.addEventListener&&Wt.addEventListener("DOMContentLoaded",function(t){var n,e;0===O&&(O=N,n=Kt.app,e=u(),O=C,null!=e&&(null==Kt.app?Kt.app=e:null!=n&&null!=(n=e.components)&&0!==n.length&&(null==(e=Kt.app.components)||0===e.length?Kt.app.components=n:e.push.apply(e,n))))});var N=2,C=4,E=N|C,O=0;function A(t){return(O&t)===t}}(),!function(){var e,r,i,p,o,l;function s(t,n,e,r){if(null==t)return null;var i=v(t)?new an.Fragment:n(t);if(null==i)return null;t=m(t);return null==t||(i.nodes=se(t,function(t){return s(t,n)})),i}function u(t,n,e){if(null==t)return null;var r=n(t);return null==r||null==t.components||(r.components=se(t.components,function(t){return u(t,n)})),r}function h(t,n,e){var r=g(t),i=g(n);if(r===i){r!==an.FRAGMENT&&e(t,n);var o=m(t),l=m(n);if(null!=o&&null!=l){for(var s=o.length,u=l.length,a=-1;++a<s&&a<u;){var c=o[a],f=l[a];null!=c.tagName&&c.tagName!==f.tagName||h(c,f,e)}return t}}}function c(t,n,e){e(t,n);var r=t.components,i=n.components;if(null!=r&&null!=i)for(var o=r.length,l=i.length,s=-1;++s<o&&s<l;){var u=r[s],a=i[s];null!=u.compoName&&u.compoName!==a.compoName||c(u,a,e)}}Ye={walk:function(t,n){return"object"==typeof t&&t.type===an.CONTROLLER?new r(t,n):(t=a(t),new e(t,n)),t},walkAsync:function(t,n,e){t=a(t),new i(t,n,e)},map:function(t,n){return(new o).map(t,n)},superpose:function(t,n,e){return(new l).join(t,n,e)}},e=function(t,n){!function t(n,e,r,i){if(null==n)return null;var o,l=!0,s=!1;!0!==v(n)&&(o=e(n));void 0!==o&&((o=new p(o)).process(new d(n,r,i)),l=o.deep,s=o.break);var u=m(n);if(null==u||!1===l||!0===s)return o;var a,c=u.length,f=0;for(;f<c;f++)if(a=u[f],null!=(o=t(a,e,n,f))&&!0===o.break)return o}(t,n)},r=function(t,n){!function t(n,e,r,i){if(null==n)return;var o=e(n,i);if(void 0!==o&&(!1===o.deep||!0===o.break))return o;var l=n.components;if(null==l)return null;var s,u=l.length,a=0;for(;a<u;a++)if(s=l[a],null!=(o=t(s,e,n,a))&&!0===o.break)return o}(t,n)},(i=function(t,n,e){this.stack=[],this.done=e,this.root=t,this.fn=n,this.process=this.process.bind(this),this.visit(this.push(t))}).prototype={current:function(){return this.stack[this.stack.length-1]},push:function(t,n,e){t=new d(t,n,e);return this.stack.push(t),t},pop:function(){return this.stack.pop()},getNext:function(t){var n,e,r=this.current().node,i=m(r);if(null==r)throw Error("Node is null");if(null!=i&&!1!==t&&0!==i.length){if(null==i[0])throw Error("Node is null");return this.push(i[0],r,0)}for(;0!==this.stack.length;)if(n=(e=this.pop()).parent,e=e.index,null==n)this.pop();else if(++e<n.nodes.length)return this.push(n.nodes[e],n,e);return null},process:function(t){var n=!0,e=!1,t=(void 0!==t&&((t=new p(t)).process(this.current()),n=t.deep,e=t.break),!0===e?null:this.getNext(n));null==t?this.done(this.root):this.visit(t)},visit:function(t){t=t.node;!1===v(t)?this.fn(t,this.process):this.process()},fn:null,done:null,stack:null},(p=function(t,n){for(var e in t)this[e]=t[e]}).prototype={break:!1,deep:!0,remove:!1,replace:null,process:function(t){if(null!=this.replace)return this.deep=!1,void(t.parent.nodes[t.index]=this.replace);var n;!0===this.remove&&(this.deep=!1,n=t.parent.nodes,t=t.index,ce.call(n,t,1))}},o=ln({map:function(t,n){return function(t){if(t.compoName)return u;return s}(t)(t,n)}}),l=ln({join:function(t,n,e){return function(t){if(t.compoName)return c;return h}(t)(t,n,e)}});var d=function(t,n,e){this.node=t,this.index=e,this.parent=n};function v(t){return an.FRAGMENT===g(t)}function m(t){var n=t.nodes;return null==n?null:Qt(n)?n:t.nodes=[n]}function g(t){var n=t.type;return null!=n?n:Qt(t)?an.FRAGMENT:null==t.tagName&&null!=t.content?an.TEXTNODE:an.NODE}function a(t){var n;return!1===v(t="string"==typeof t?dn(t):t)&&((n=new an.Fragment).appendChild(t),t=n),t}}(),a=function(t,n){Ye.walkAsync(t,function(t,n){var e=z[t.tagName];null!=e?e(t,n):n()},n)},lt=function(t,n){z[t]=n},!function(){var r,c,i,f,F,P,o,p,s,h,d,v,t,n,e,l,D,L,B,U,H,V,G,W,z,u,q,K,X,Y,a,Q,J,Z,tt,nt,m,et,rt,g,it,ot,lt,y,b,x,w,st,ut,at,_,ct,ft,pt,ht,dt,vt,k,N,C,E,O,mt,A,gt,S,T,yt,j,I;function bt(){var t=Kt.document.baseURI,n=t.indexOf("?");return-1===n?t:t.substring(0,n)}function xt(){return Kt.location.origin+Kt.location.pathname}function wt(){var t=Kt.document.head;if(null==t)return xt();t=t.querySelector("base");return null==t?xt():t.href}function _t(t){for(var n=t;J.test(n);)n=n.replace(J,"");return n}function M(t,n,e){n=s(n,Qe.resolveLocation(e));if(n in a)return a[n];e=a[n]=new tn;return t(n,e.pipeCallback()),e}function $(r){return function(t){var n=r(),e=c.version;return n(t=null!=e?P(t,"v",e):t)}}function kt(){return null==c.base?c.base=o():!0===h(c.base)&&(c.base=d(o(),c.base)),c.base}function Nt(t,n,e,r){return h(t)?t=d(m(n,e,r),t):47===t.charCodeAt(0)&&(t=d(kt(),t)),p(t)}function Ct(t){return""!==f(t)}function Et(t){var t=w(t),n=_[t];return n=null==n?_[t]={}:n}function Ot(t,n,s,u){var a=i(n),c={mask:[],data:[],style:[],script:[]};Ye.walkAsync(t,function(t,e){if("import"!==t.tagName)return e();var n,r,i,o,l=function(t,n){var e=t.path,t=t.contentType;null!=t&&"mask"!==t||""!==f(e)||(e+=".mask");h(e)&&(e=d(n,e));return p(e)}(t,a),t=x(t);if(!1===s.deep)return c[t].push(l),e();"mask"===t?(r=s,i=function(t,n){if(t)return u(t);c.mask.push(n),e()},o={path:n=l,dependencies:null},v(n).done(function(t){Ot(dn(t),n,r,function(t,n){t?i(t):(o.dependencies=n,i(null,o))})}).fail(i)):(c[t].push(l),e())},function(){u(null,c)})}function R(t,n){for(var e=function n(t,e,r){if(null==t)return r;var i,o=t[e],l=o.length,s=-1;for(;++s<l;)"string"==typeof(i=o[s])?r.unshift(i):(r.unshift(i.path),n(i.dependencies,e,r));"mask"!==e&&t.mask.forEach(function(t){n(t.dependencies,e,r)});return r}(t,n,[]),r=0;r<e.length;r++)for(var i=r+1;i<e.length;i++)e[r]===e[i]&&(e.splice(i,1),i--);return e}function At(t,n){return new(function(t){var n=w(t),e=r[n];if(null!=e)return e;throw Error("Import is not supported for type "+n+" and the path "+t.path)}(t))(t.path,n)}function St(t,n){return ln({scope:n.scope,location:n.location,nodes:t,getHandler:Tt(n)})}function Tt(n){return function(t){return jt.call(this,n,t)}}function jt(t,n){if(null==t.error){var e=t.exports,r=e[n];if(null!=r)return r;e=e.__handlers__;if(null!=e&&null!=(r=e[n]))return r;for(var i,o=t.importItems,l=o.length;-1<--l;)if("mask"===(i=o[l]).type){if(null!=(r=i.getHandler(n)))return r}else if(null!=(r=i.imports&&i.imports[n]))return r;return null}}i=function(t){return t.substring(0,t.lastIndexOf("/")+1)},f=function(t){var n=t.indexOf("?"),n=(-1!==n&&(t=t.substring(0,n)),tt.exec(t));return null==n?"":n[1]},F=function(t,n){-1===(s=t.indexOf("/"))&&(s=t.length);var e=t.substring(1,s),t=t.substring(s+1),n=n[e];if(null==n)return null;if(1===n.indexOf("{"))return d(n,t);for(var r=n.split("{"),i=t.split("/"),o=i.length,l=r.length,s=0;++s<l;){var u=r[s],a=u.indexOf("}"),c=0|u.substring(0,a),c=c<o?i[c]:i[o-1];s===l-1&&s<i.length&&(c=d(c,i.slice(s).join("/"))),r[s]=(c||"")+u.substring(a+1)}return d.apply(null,r)},P=function(t,n,e){var r=-1===t.indexOf("?")?"?":"&";return t+r+n+"="+e},o=function(){if(null!=l)return l;if(null==pe)return"";var t="baseURI"in pe?bt:wt;return t=t(),l=function(t){return 47===t.charCodeAt(t.length-1)?t:t+"/"}(t.replace(Z,""))},p=function(t){return _t(t.replace(/\\/g,"/").replace(/([^:\/])\/{2,}/g,"$1/").replace(/^\.\//,"").replace(/\/\.\//g,"/"))},s=function(t,n){t=p(t);return h(t)?p(d(n||o(),t)):!Q.test(t)&&47===t.charCodeAt(0)&&Dt.base?d(Dt.base,t):t},h=function(t){switch(t.charCodeAt(0)){case 46:return!0;case 47:return!1}return!1===Q.test(t)},d=function(t,n,e,r,i){for(var o,l="",s=arguments.length,u=-1;++u<s;)(o=arguments[u])&&(o=p(o),""===l?l=o:("/"!==l[l.length-1]&&(l+="/"),l+=o="/"===o[0]?o.substring(1):o));return _t(l)},Q=/^[\w\-]{2,}:\/\//i,J=/[^\/\.]+\/\.\.\//,Z=/\/[^\/]+\.\w+(\?.*)?(#.*)?$/,tt=/\.(\w+)$/,H=function(t,i){var o=new XMLHttpRequest;o.onreadystatechange=function(){var t,n,e,r;4===o.readyState&&(t=o.responseText,0!==(n=o.status)&&200!==n&&(r=t||o.statusText),0===n&&""===t&&(r=t||o.statusText||"File is not accessible"),i(e=null!=r?{status:n,content:r}:e,t))},o.open("GET",t,!0),o.send()},V=function(t,n){var e=void 0,r=Wt.createElement("link");r.rel="stylesheet",r.href=t,"onreadystatechange"in r?r.onreadystatechange=function(){"complete"!==this.readyState&&"loaded"!==this.readyState||e()}:r.onload=r.onerror=e,(W=void 0===W?Wt.getElementsByTagName("head")[0]:W).appendChild(r),n()},G=function(t,n){t=new X(t).done(function(t){n(null,t)}).fail(function(t){n(t)});z.load(t)},X=ln(tn,{exports:null,url:null,state:0,constructor:function(t){this.url=t},load:function(){if(0!==this.state)return this;this.state=1,Kt.module={};var n=this;return q(this.url,function(t){n.state=4,t&&"error"===t.type?n.reject(t):n.resolve(n.exports=Kt.module.exports)}),this}}),z={load:function(t){u.push(t),function t(){if(0===u.length)return;var n=u[0];if(0!==n.state)return;n.load().always(function(){u.shift(),t()})}()}},u=[],q=function(t,n){var e=Wt.createElement("script");e.type="text/javascript",e.src=t,"onreadystatechange"in e?e.onreadystatechange=function(){"complete"!==this.readyState&&"loaded"!==this.readyState||n()}:e.onload=e.onerror=n,(K=void 0===K?Wt.getElementsByTagName("head")[0]:K).appendChild(e)},Y=function(t,r){H(t,function(t,n){if(t)r(t);else{var e;try{e=JSON.parse(n)}catch(t){return void r("JSON error: "+String(t))}r(null,e)}})},D=function(t,n){return M(H,t,n)},L=function(t,n){return M(G,t,n)},B=function(t,n){return M(V,t,n)},U=function(t,n){return M(Y,t,n)},a=Object.create(null),c={base:null,nsBase:"/",version:null,es6Modules:!1,moduleResolution:"classic",ext:{mask:"mask",script:"js",style:"js"},prefixes:{}},v=$(function(){return Dt.getFile||D}),t=$(function(){return Dt.getScript||L}),n=$(function(){return Dt.getStyle||B}),e=$(function(){return Dt.getJson||Dt.getData||U}),xe("config",function(t){var n,t=t.modules;null!=t&&(n=nt[t],!1===Xt(n)?sn("Module system is not supported: "+t):n())}),nt={default:function(){Dt.getScript=Dt.getFile=Dt.getStyle=null},include:function(){Dt.getScript=t("js"),Dt.getStyle=t("css"),Dt.getFile=t("load");var i=include;function t(r){return function(e){return tn.run(function(n,t){i.instance("/")[r](e+"::Module").done(function(t){return"css"===r?n():"js"===r?n(t.Module):void n(t[r].Module)})})}}}},"undefined"!=typeof include&&Xt(include&&include.js)&&Ve("modules","include"),m=function(t,n,e){if(null!=e)return e.location;for(;null!=n;){if(null!=n.location)return n.location;if(null!=n.resource&&n.resource.location)return n.resource.location;n=n.parent}e=null;return null!=t&&(null!=t.filename&&(e=i(p(t.filename))),null!=t.dirname&&(e=p(t.dirname+"/"))),null==e?o():!1===h(e)?e:d(kt(),e)},et=function(t,n,e){var r;return"base"===n||"nsBase"===n?("/"!==(r=p(e))[r.length-1]&&(r+="/"),t[n]=r,this):(r=nn(t,n),Yt(r)&&Yt(e)?(rn(r,e),this):void en(t,n,e))},rt=function(t,n,e,r){return!1===Ct(t)&&(t+=".mask"),Nt(t,n,e,r)},g=function(t,n,e,r,i){var o=t.path;if("@"===(o=null==o&&null!=t.namespace?function(t){var n=t.contentType||"script",e=t.namespace.replace(/\./g,"/");"/"===e[0]?e="."+e:null!=(r=c.nsBase)&&(e=d(r,e));var r=t.exports;{var i;null==r?e+="/"+t.alias:1===r.length&&(r=r[0],i=r.name,e+="/"+i,"script"===n&&!0!==c.es6Modules&&(t.alias=r.alias||i,t.exports=null))}r=c.ext[n]||n;return e+="."+r}(t):o)[0]&&null==(o=F(o,c.prefixes))&&(o=t.path,Ne("Prefix not defined: "+o,t)),"/"===o[o.length-1]&&null!=t.exports&&(o+=t.exports[0].name),!1===Ct(o)){var l=o.charCodeAt(0);if(47===l||46===l){l=t.contentType;null!=l&&"mask"!==l||(o+=".mask")}else if(it(o))return o}return!1===i?o:Nt(o,n,e,r)},it=function(t){return"node"===c.moduleResolution&&/^([\w\-]+)(\/[\w\-_]+)*$/.test(t)},ot=function(r,t,n,i){var o,e=/^([\w\-]+)/.exec(t)[0],l=t.substring(e.length+1),s=(l&&!1===Ct(l)&&(l+="."+lt[r]),""),t=/(\w{2,5}:\/{2,3}[^/]+)/.exec(n),u=(t&&(s=t[0],n=n.substring(s.length)),n),a=[];function c(){o=d(s,u,"/node_modules/",e,"/"),a.unshift(d(o,"package.json")),v(a[0]).then(function(t){f(null,t)},f)}function f(t,n){var e;if(n)try{e=JSON.parse(n)}catch(t){}if(null!=t||null==e)return(n=u.replace(/[^\/]+\/?$/,""))===u?void i("Module was not resolved: "+a.join(",")):(u=n,void c());l?i(null,o+l):(n="mask"===r&&e.mainMask?e.mainMask:"js"===r&&e.main?e.main:"index."+lt[r],i(null,d(o,n)))}c()},lt={js:"js",mask:"mask",css:"css"},y={script:"script",style:"style",data:"data",mask:"mask",html:"html",js:"script",ts:"script",es6:"script",coffee:"script",css:"style",scss:"style",sass:"style",less:"style",json:"data",yml:"data",txt:"text",text:"text",load:"text"},b=function(t){t=t.contentType||f(t.path);return""===t||"mask"===t||"html"===t},x=function(t){var n=t.contentType;if(null==n&&null!=t.moduleType){var e=y[t.moduleType];if(null!=e)return e}e=n||f(t.path);return""===e||"mask"===e?"mask":y[e]},w=function(t){return t.moduleType||x(t)},_={},st=function(t){return Et(t)[t.path]},ut=function(t,n){return Et(t)[t.path]=n},at=function(t){if(null==t)_={};else for(var n in _)delete _[n][t]},pt={deep:!0,flattern:!(ct=function(t,n,e){var r,i,e=ge(e,pt),o=new tn,t="string"==typeof t?dn(t):t;return i=o,Ot(t,n,r=e,function(t,n){if(t)return i.reject(t);!0===r.flattern&&!0===r.deep&&(n=ft(n)),i.resolve(n)}),i})},ft=function(t){return{mask:R(t,"mask"),data:R(t,"data"),style:R(t,"style"),script:R(t,"script")}},dt={minify:!(ht=function(i,t,n){var o=ge(n,dt);return tn.run(function(n,e){function r(t){t.mask+="\n"+i,n(t)}ct(i,t,{flattern:!0}).fail(e).done(function(t){var n,c,f,p,h,d;n=t,c=o,f=r,p=e,h=["mask","script","style","data"],d={mask:"",data:"",style:"",script:""},function e(){if(0===h.length)return d.data&&(d.script=d.data+"\n"+d.script),f(d);var t,r,i,o,l,s,u,a=h.shift();r=c,i=function(t,n){if(t)return p(t);d[a]=n,e()},o=n[t=a],l=o.length,s=-1,u=[],function n(){++s===l?i(null,u.join("\n")):vt[t](o[s],r).fail(i).done(function(t){u.push("/* source "+o[s]+" */"),u.push(t),n()})}()}()})})})},vt={mask:function(r,i,t){return tn.run(function(e,t){v(r).fail(t).done(function(t){var n=Ye.walk(t,function(t){if("link"===t.tagName&&t.attr.href)return{remove:!0}}),n=Lt("module").attr("path",r).append(n),t=We(n[0],{indent:i.minify?0:4});e(t)})})},script:function(t,n){return(Dt.buildScript||function(r,t,n){return tn.run(function(e,t){v(r).fail(t).done(function(t){var n="var module = { exports: null }\n";e(n+(t+";\n")+('mask.Module.registerModule(module.exports, new mask.Module.Endpoint("'+r+'", "script"))'))})})})(t,n)},style:function(t,n){return(Dt.buildStyle||function(t,n){return v(t)})(t,n)},data:function(t,n){return(Dt.buildData||function(i,o,t){return tn.run(function(e,r){v(i).fail(r).done(function(t){var n;try{n="string"==typeof t?JSON.parse(t):t}catch(t){return void r(t)}t=JSON.stringify(n,null,o.minify?4:void 0);e("module = { exports: "+t+' }\nmask.Module.registerModule(module.exports, new mask.Module.Endpoint("'+i+'", "json"))')})})})(t,n)}},k=ln(tn,{type:null,path:null,location:null,exports:null,state:0,constructor:function(t,n){this.path=t,this.parent=n,this.exports={},this.location=i(t),this.complete_=this.complete_.bind(this)},loadModule:function(){if(0!==this.state)return this;this.state=1;var e=this;return it(this.path)?ot(this.type,this.path,this.parent.location,function(t,n){null!=t?e.onLoadError_(t):(e.location=i(n),e.path=n,e.doLoad())}):e.doLoad(),this},doLoad:function(){var n=this;this.load_(this.path).then(function(t){return n.onLoadSuccess_(t)},function(t){return n.onLoadError_(t)})},complete_:function(t,n){this.exports=n,this.error=t,this.state=4,t?this.reject(t):this.resolve(this)},onLoadSuccess_:function(t){null==this.preprocess_?this.complete_(null,t):this.preprocess_(t,this.complete_)},onLoadError_:function(t){null==this.preprocessError_?this.complete_(t):this.preprocessError_(t,this.complete_)},load_:null,preprocess_:null,preprocessError_:null,register:gn,getExport:function(t){var n=this.exports;return"*"!==t?nn(n,t):n}}),N=function(t,n,e){this.path=t,this.contentType=n,this.moduleType=e},S=function(t,n,e,r){n=g(t,n,e,r),e=new N(n,t.contentType,t.moduleType),n=st(e);return n=null==n?ut(e,At(e,r)):n},T=function(t,n,e,r,i){n.path=rt(n.path,e,r,i);e=S(n,e,r,i);return b(n)?e.onLoadSuccess_(t):(e.state=4,e.exports=t,e.resolve(e)),e},yt=function(t,n,e){y[n]=t,r[n]=ln(r[t],e)},E=ln({type:null,constructor:function(t,n,e){this.node=n,this.path=t.path,this.alias=n.alias,this.exports=n.exports,this.async=n.async,this.contentType=n.contentType,this.moduleType=n.moduleType,this.module=S(t,null,null,e),this.parent=e,this.imports=null},eachExport:function(t){var n=this.alias;if(null!=n)t.call(this,n,"*",n);else{var e=this.exports;if(null!=e)for(var r=e.length,i=-1;++i<r;){var o=e[i];t.call(this,null==o.alias?o.name:o.alias,o.name,o.alias)}}},hasExport:function(t){if(this.alias===t)return!0;var n=this.exports;if(null!=n)for(var e=n.length,r=-1;++r<e;){var i=n[r];if((null==i.alias?i.name:i.alias)===t)return!0}return!1},getExport:function(t){return this.imports[t]},getExportedName:function(t){if(this.alias===t)return"*";var n=this.exports;if(null!=n)for(var e,r=n.length,i=-1;++i<r;)if(((e=n[i]).alias||e.name)===t)return e.name;return null},loadImport:function(n){var e=this;this.module.loadModule().fail(n).done(function(t){n(null,e)})},registerScope:function(r){this.imports={},this.eachExport(function(t,n,e){this.registerExport_(r,t,n,e)})},registerExport_:function(t,n,e,r){var i,o,l=this.module,r=r||e,s=null;if(null==(s="async"===this.async&&l.isBusy()?(i=new tn,o=this,l.then(function(){var t=l.getExport(e);null==t&&o.logError_("Exported property is undefined: "+e),i.resolve(t)},function(t){i.reject(t)}),i):l.getExport(e)))this.logError_("Exported property is undefined: "+e);else{if("*"===e&&c.es6Modules&&null!=s.default){var u,a=!0;for(u in s)if("default"!==u&&"_"!==u[0]){a=!1;break}a&&(Ne("Default ONLY export is deprecated: `import * as foo from X`. Use `import foo from X`",this.node),s=s.default)}if(null==t.scope&&(t.scope={}),"*"===n)throw new Error("Obsolete: unexpected exportName");this.imports[n]=s,en(t.scope,r,s),Ht(r)}},logError_:function(t){var n="\n(Module) "+(this.parent||{path:"root"}).path;n+="\n  (Import) "+this.path,_e(n+="\n    "+t,this)}}),mt=(O={}).script=ln(E,{type:"script",contentType:"script"}),O.data=ln(mt,{type:"data",contentType:"json"}),j=O.mask=ln(E,{type:"mask",contentType:"mask",getHandler:function(t){var n=this.module;if(null!=n){if(null!=n.error)return this.hasExport(t)?(this.logError_("Resource for the import `"+t+"` not loaded"),this.empty):null;t=this.getExportedName(t);return null==t?null:n.exports[t]||n.queryHandler(t)}},empty:function(){}}),O.html=ln(j,{type:"mask",contentType:"html"}),O.style=ln(E,{type:"style",contentType:"css",registerScope:gn}),O.text=ln(mt,{type:"text",contentType:"txt"}),C=function(t,n,e,r){var n=g(t,n,e,r),e=new N(n,t.contentType,t.moduleType);return n=t,t=r,new(function(t){var n=x(t),e=O[n];if(null!=e)return e;throw Error("Module is not supported for type "+n+" and the path "+t.path)}(r=e))(r,n,t)},gt=function(t){var n=t.type;if(n===an.NODE&&"imports"===t.tagName)return t.nodes;if(n!==an.FRAGMENT&&null!=n)return[t];var e=t;if(n===an.FRAGMENT&&null==(e=t.nodes))return[];for(var r,i=e.length,o=-1;++o<i;)"imports"===(r=e[o]).tagName&&(e.splice.apply(e,[o,1].concat(r.nodes)),o--);return e},A=(r={}).mask=ln(k,{type:"mask",scope:null,source:null,modules:null,exports:null,importItems:null,load_:v,loadModule:function(){return 0===this.state?k.prototype.loadModule.call(this):(2===this.state&&(this.state=3,(t=this).preprocess_(this.source,function(){t.state=4,t.resolve(t)})),this);var t},preprocessError_:function(t,n){var e="Load error: "+this.path;t&&t.status&&(e+="; Status: "+t.status),this.source=Ee(e),n.call(this,t)},preprocess_:function(t,n){for(var e,t="string"==typeof t?dn(t,this.path):t,r=(this.source=t,this.importItems=[],this.exports={__nodes__:[],__handlers__:{}},gt(t)),i=[],o=r.length,l=-1;++l<o;)switch((e=r[l]).tagName){case"import":i.push(e),this.importItems.push(C(e,null,null,this));break;case"module":var s=rt(e.attr.path,null,null,this),u=e.attr.contentType,s=new N(s,u);T(e.nodes,s);break;case"define":case"let":continue;default:this.exports.__nodes__.push(e)}var a=this,c=i,f=function(){n.call(this,null,function(t,n,e){var r=e.exports,i=e.importItems,o=Tt(e),l=-1,s=i.length;for(;++l<s;){var u=i[l];u.registerScope&&u.registerScope(e)}l=-1,s=t.length;for(;++l<s;){var a,c,f=t[l],p=f.tagName;"define"!==p&&"let"!==p||(a={getHandler:function(n,e){return null!=n?function(){var t=n.apply(this,arguments);return null!=t?t:e.apply(this,arguments)}:e}(Vt,o),getModule:function(n){return function(t){return n}}(e),location:e.location},a=ae.create(f,n,e,a),null==(c=a.prototype).scope&&null==e.scope||(c.scope=rn(c.scope,e.scope)),c=f.name,"define"===p&&(r[c]=a,It(c,a)),"let"===p&&Ht(c),r.__handlers__[c]=a)}return r["*"]=ln(Gt,{getHandler:o,location:e.location,nodes:r.__nodes__,scope:e.scope}),r}(r,null,this))},p=a.importItems,h=p.length,d=h,v=-1;function m(){0<--h||f.call(a)}0===h?f.call(a):function t(){for(-1<v&&m();++v<d;){var n=c[v],e=m;if("async"===n.async&&(e=null),"sync"===n.async&&(e=t),function(t,n,e){t.loadImport(function(t){t&&Mt(t,n),e&&e()})}(p[v],n,e),"async"===n.async&&m(),"sync"===n.async)return}}()},getHandler:function(t){return jt.call(this,this,t)},queryHandler:function(t){if(this.error)return St(this.source,this);var n=this.exports.__nodes__;return null!=(n="*"!==t?function(t,n){var e,r=[],i=t.length,o=-1;for(;++o<i;)(e=t[o]).tagName===n&&r.push(e);return r}(n,t):n)&&0!==n.length?St(n,this):null},getExport:function(t){return this.getHandler(t)||this.queryHandler(t)}}),j=r.script=ln(k,{type:"script",load_:t,preprocessError_:function(t,n){un("Resource "+this.path+" thrown an Exception: "+t),n(t)},getExport:function(t){var n=k.prototype.getExport,t=n.call(this,t);return null==t&&c.es6Modules?n.call(this,"default"):t}}),r.data=ln(j,{type:"data",load_:e}),r.html=ln(A,{type:"mask",preprocess_:function(t,n){t="string"==typeof t?Ge(t):t;return A.prototype.preprocess_.call(this,t,n)}}),r.style=ln(k,{type:"style",load_:n}),r.text=ln(j,{type:"text",load_:v,getExport:function(t){return this.exports}}),yn.parseMaskContent=function(t,n){return tn.run(function(e,r){new A(n||"").preprocess_(t,function(t,n){t?r(t):e(n)})})},I=function(t,n){if(1!==arguments.length)return et(c,t,n),this;if(Zt(t))return nn(c,t);if(Yt(t))for(var e in t)et(c,e,t[e]);return this},$t.module=ln({constructor:function(t,n,e,r,i){var o=s(t.attr.path,m(e,i)),l=t.attr.type,o=new N(o,l);T(t.nodes,o,e,i)},render:gn}),$t["import:base"]=function(t,n,e,r,i){t=cn(t.expression,n,e,i);I("base",t)},$t["import:cfg"]=function(t,n,e,r,i){null!=t.expression&&(t=Fe(t.expression,n,e,i),I.apply(null,t))},$t.import=ln({meta:{serializeNodes:!0},constructor:function(t,n,e,r,i){null==t.alias&&null==t.exports&&b(t)&&(this.module=S(t,e,i))},renderStart:function(t,n){var e;null!=this.module&&(n=pn.pause(this,n),(e=this).module.loadModule().done(function(){e.nodes=e.module.exports.__nodes__,e.scope=e.module.scope,e.location=e.module.location,e.getHandler=e.module.getHandler.bind(e.module)}).fail(function(t){_e(t,this),e.nodes=e.module.source}).always(n))}}),$t.imports=ln({importItems:null,load_:function(e,t){var o=this.importItems,r=this,l=o.length,s=l,u=t,a=-1;function c(t,n){null==t&&(n.registerScope&&n.registerScope(r),null!=e._modules&&e._modules.add(n.module)),0==--s&&null!=u&&u()}!function t(n,e){for(0!==arguments.length&&c(n,e);++a<l;){var r=o[a],i=("async"===r.async&&0==--s&&(u(),u=null),"sync"===r.async?t:c);if(r.loadImport(i),"sync"===r.async)break}}()},start_:function(t,n){for(var e,r,i=pn.pause(this,n),o=this.nodes,l=o.length,s=-1,u=this.importItems=[];++s<l;)"import"===(r=o[s]).tagName&&(null!=r.path&&-1!==r.path.indexOf("~")&&(e=vn(r.path),Xt(e)&&(r.path=e("attr",t,n,null,this))),u.push(C(r,n,this)));this.load_(n,i)},renderStart:function(t,n){this.start_(t,n)},renderStartClient:function(t,n){this.start_(t,n)},getHandler:function(t){for(var n,e,r=this.importItems,i=r.length,o=-1;++o<i;){switch((n=r[o]).type){case"mask":e=n.getHandler(t);break;case"script":e=n.getExport(t)}if(null!=e)return e}return null},getHandlers:function(){for(var t,n={},e=this.importItems,r=e.length,i=-1;++i<r;)"mask"===(t=e[i])&&(t=t.getHandlers(),rn(n,t));return n}}),function(){var r,t=this&&this.__extends||(r=function(t,n){return(r=Object.setPrototypeOf||{__proto__:[]}instanceof Array&&function(t,n){t.__proto__=n}||function(t,n){for(var e in n)Object.prototype.hasOwnProperty.call(n,e)&&(t[e]=n[e])})(t,n)},function(t,n){if("function"!=typeof n&&null!==n)throw new TypeError("Class extends value "+String(n)+" is not a constructor or null");function e(){this.constructor=t}r(t,n),t.prototype=null===n?Object.create(n):(e.prototype=n.prototype,new e)}),n=this&&this.__decorate||function(t,n,e,r){var i,o=arguments.length,l=o<3?n:null===r?r=Object.getOwnPropertyDescriptor(n,e):r;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)l=Reflect.decorate(t,n,e,r);else for(var s=t.length-1;0<=s;s--)(i=t[s])&&(l=(o<3?i(l):3<o?i(n,e,l):i(n,e))||l);return 3<o&&l&&Object.defineProperty(n,e,l),l},n=(e.prototype.domInsert=function(){this.strategy.emit("domInsert")},e.prototype.splitNodes_=function(){var r={"@progress":"progressNodes","@fail":"errorNodes","@done":"completeNodes"};zt(this.nodes,function(t){var n=t.tagName,e=t.nodes,n=r[n],t=(null==n&&(n="completeNodes",e=[t]),t.expression&&(this[n+"Expr"]=t.expression),this[n]);this[n]=null==t?e:Array.prototype.concat.call(t,e)},this),this.nodes=null},e.prototype.prepareKeys_=function(){for(var t in this.attr)t===this.attr[t]&&(null==this.keys&&(this.keys=[]),this.keys.push(t))},e.prototype.prepareImports_=function(){var t=pn.closest(this,"imports");if(null!=t)return this.importItems=t.importItems},e.prototype.initStrategy_=function(){var t=this.expression;if(t&&null==this.keys)return-1!==t.indexOf("(")||-1!==t.indexOf(".")?void(this.strategy=new s(this)):void(this.strategy=new c(this));if(null!=this.keys){if(1===this.keys.length)return void(this.strategy=new h(this,this.keys[0],this.expression));if(1<this.keys.length&&null==t)return void(this.strategy=new c(this))}t=(t=(t="Unsupported await strategy. `(")+(this.expression||"")+") ")+(this.keys&&this.keys.join(" ")||"");throw new Error(t)},e.prototype.getModuleFor=function(n){for(var t,e=this.parent;null!=e&&null==t;)t=e.getModule&&e.getModule()||e.importItems&&e||null,e=e.parent;if(null==t||null==t.importItems)return null;var r=t.importItems.find(function(t){return t.hasExport(n)});return r&&r.module||null},e.prototype.await_=function(t,n,e){this.progress_(n,e),this.strategy.process(t,n,e);var t=He(this,t,n,e),r=this;this.strategy.done(function(){r.complete_()}).fail(function(t){r.error_(t)}).always(t)},e.prototype.renderStart=function(t,n,e){this.splitNodes_(),this.prepareKeys_(),this.prepareImports_(),this.initStrategy_(),this.await_(t,n,e)},e.prototype.error_=function(t){this.nodes=this.errorNodes||Ee(t.message),this.model=t,this.errorNodesExpr&&this.initScope(this.errorNodesExpr,[t])},e.prototype.progress_=function(t,n){var e=this.progressNodes;null!=e&&(e.some(function(t){return t.type===an.TEXTNODE})&&(e=Lt("div").append(e)),e={type:an.COMPONENT,nodes:e,controller:new pn,attr:{}},Rt(e,null,t,n,this))},e.prototype.complete_=function(){var t=this.progressNodes&&this.components&&this.components[0];t&&t.remove(),null!=this.completeNodesExpr&&this.initScope(this.completeNodesExpr,this.strategy.getExports()),this.nodes=this.strategy.getNodes()},e.prototype.initScope=function(t,n){this.scope={};for(var e=N(t),r=e.length;-1<--r;)this.scope[e[r]]=n[r]},n([pn.deco.slot()],e.prototype,"domInsert",null),e);function e(){this.nodes=null,this.attr=null,this.expression=null,this.scope=null,this.parent=null,this.model=null,this.components=null,this.progressNodes=null,this.progressNodesExpr=null,this.completeNodes=null,this.completeNodesExpr=null,this.errorNodes=null,this.errorNodesExpr=null,this.keys=null,this.strategy=null,this.importItems=null}$t.await=n;t(o,i=tn),o.prototype.getNodes_=function(){return this.awaiter.completeNodes},o.prototype.getNodes=function(){return this.getNodes_()},o.prototype.process=function(){for(var t=[],n=0;n<arguments.length;n++)t[n]=arguments[n];throw Error("Not implemented")},o.prototype.emit=function(t){for(var n=[],e=1;e<arguments.length;e++)n[e-1]=arguments[e]};var i,n=o;function o(t){var n=i.call(this)||this;return n.awaiter=t,n.error=null,n}t(u,l=n),u.prototype.process=function(){this.awaitable=new b(this.awaiter.parent,this.awaiter.expression),this.awaitable.pipe(this)},u.prototype.getExports=function(){return this.awaitable.exports};var l,s=u;function u(){return null!==l&&l.apply(this,arguments)||this}t(f,a=n),f.prototype.process=function(){var e=this,t=(this.awaiter.expression?N(this.awaiter.expression):this.awaiter.keys).map(function(t){var n=e.awaiter.getModuleFor(t);return null!=n?new m(n):new b(e.awaiter.parent,t)}),n=t.length;t.forEach(function(t){t.done(function(){null==e.error&&0==--n&&e.resolve()}).fail(function(t){e.error=t,e.reject(t)})}),this.awaitables=t},f.prototype.getExports=function(){return this.awaitables.reduce(function(t,n){return t.concat(n.getExports())},[])};var a,c=f;function f(){return null!==a&&a.apply(this,arguments)||this}t(d,p=n),d.prototype.process=function(t,n,e){var r,i=this.awaiter.getModuleFor(this.name);null==i?this.render(t,n,e):(r=this,i.done(function(){r.render(t,n,e)}).fail(this.rejectDelegate()))},d.prototype.render=function(t,n,e){var r=this,i=Object.create(this.awaiter.attr);i[this.name]=null,this.awaitableRender=new _(this.name,i,this.expr,this.getNodes_(),t,n,e,this.awaiter),this.awaitableRender.pipe(this).then(function(){r.isDomInsert&&pn.signal.emitIn(r.awaiter,"domInsert")})},d.prototype.getNodes=function(){return null},d.prototype.emit=function(t){"domInsert"===t&&(this.isDomInsert=!0)};var p,h=d;function d(t,n,e){t=p.call(this,t)||this;return t.name=n,t.expr=e,t.isDomInsert=!1,t}t(g,v=tn),g.prototype.getExports=function(){return[this.module.exports]};var v,m=g;function g(t){var n=v.call(this)||this;return n.module=t,n.module.pipe(n),n}t(x,y=tn),x.prototype.onResolve=function(){this.error||(this.exports.push.apply(this.exports,arguments),0==--this.await_&&this.resolve(this.exports))},x.prototype.onReject=function(t){this.error=t||Error("Rejected"),this.reject(this.error)},x.prototype.getExports=function(){return this.exports};var y,b=x;function x(t,n){var e=y.call(this)||this,r=(e.error=null,e.exports=[],e.onResolve=e.onResolve.bind(e),e.onReject=e.onReject.bind(e),Fe(n,t.model,null,t)),i=r.length,o=-1;for(e.await_=i;++o<i;){var l=r[o];null==l||!1===Xt(l.then)?(e.await_--,e.exports.push(l)):l.then(e.onResolve,e.onReject)}return 0===e.await_&&e.resolve(e.exports),e}t(k,w=tn),k.prototype.onComplete=function(t){this.anchor.parentNode.insertBefore(t,this.anchor),this.resolve()};var w,_=k;function k(t,n,e,r,i,o,l,s){var u=w.call(this)||this,l=(u.onComplete=u.onComplete.bind(u),u.anchor=Wt.createComment(""),l.appendChild(u.anchor),{type:an.NODE,tagName:t,nodes:r,expression:e,attr:n});return qe(l,i,Ue.clone(o),null,s).then(u.onComplete,u.rejectDelegate()),u}function N(t){for(var n=t.split(","),e=n.length,r=-1,i=new Array(e);++r<e;)i[r]=n[r].trim();return i}}(),Qe={ModuleMask:A,Endpoint:N,createModule:S,registerModule:T,registerModuleType:yt,createImport:C,isMask:b,getType:x,getModuleType:w,cfg:I,resolveLocation:m,resolvePath:g,getDependencies:ct,build:ht,clearCache:at,getCache:st,reload:function(t){},types:k.types,File:{get:v,getScript:t,getStyle:n,getJson:e}}}(),!function(){function s(t,n,e,r){for(;;){if(cn(t.expression,n,e,r,t))return t.nodes;if(null==(t=t.nextSibling)||"else"!==t.tagName)return null;var i=t.expression;if(null==i||""===i)return t.nodes}}var u,C,E,o,l,a,c,f,i;function t(t){function n(){}return n.prototype={meta:{serializeScope:!0},serializeScope:g,type:an.COMPONENT,compoName:t,renderEnd:v,dispose:m},n}function p(t,n,e,r,i,o,l,s){Rt(h(e,t,n[0],n[1],n[2],n[3]),r,i,o,l,s)}function h(t,n,e,r,i,o){if("of"===i)if(!1===Qt(n))return un("<ForStatement> Value is not enumerable",n),null;else{for(var l,s=t,u=n,a=e,c=r,f=o,p=-1,h=u.length,d=new Array(h);++p<h;)(l={})[a]=u[p],c&&(l[c]=p),d[p]=O(C,s,l,p,a,f);return d}if("in"===i){if("object"!=typeof n)return sn("<ForStatement> Value is not an object",n),null;Qt(n)&&sn("<ForStatement> Consider to use `for..of` for Arrays");var v,m,g,y=t,b=n,x=e,w=r,_=o,k=[],N=0;for(m in b)g=b[m],(v={})[x]=m,w&&(v[w]=g),k[N++]=O(E,y,v,m,w,_);return k}}function O(t,n,e,r,i,o){return{type:an.COMPONENT,tagName:t,nodes:n,controller:d(t,e,r,i,o)}}function d(t,n,e,r,i){return{meta:{serializeScope:!0},compoName:t,scope:n,elements:null,propVal:r,key:e,expression:i,renderEnd:v,dispose:m,serializeScope:g}}function v(t){this.elements=t}function m(){this.elements&&(this.elements.length=0)}function g(t,n){var e=this.expression,r=this.key,i=this.propVal,o=t[i];return null!=o&&"object"==typeof o&&(t[i]="$ref:("+e+')."'+r+'"'),t}function y(t){a=(o=t).length,l=0;var n,e,r,i,t=b();if(40===t&&(i=!0,l++,b()),n=x(),44===(t=b())){if(!0!==i)return void w("Parentheses must be used in multiple var declaration");l++,b(),e=x()}if(i){if(41!==(t=b()))return void w("Closing parentheses expected");l++}if(105===(t=b())&&110===o.charCodeAt(++l)&&(r="in"),null!=(r=111===t&&102===o.charCodeAt(++l)?"of":r))return c[0]=n,c[1]=e,c[2]=r,c[3]=o.substring(++l),c;w("Invalid FOR statement. (in|of) expected")}function b(){for(;l<a;l++){var t=o.charCodeAt(l);if(!(t<33))return t}return-1}function x(){for(var t=l;l<a;l++){var n=o.charCodeAt(l);if(48<n&&n<57){if(t===l)return w("Variable name begins with a digit")}else if(!(36===n||95===n||97<=n&&n<=122||65<=n&&n<=90))break}if(t!==l)return o.substring(t,l);w("Variable declaration expected")}function w(t){throw new Error("<ForStatement parser> "+t+" `"+o.substring(l,20)+"`")}function _(t,n,e,r){return{type:an.COMPONENT,tagName:i,nodes:t,controller:k(n,r,e)}}function k(t,n,e){return{compoName:i,model:t,elements:null,scope:{index:n},modelRef:"".concat(e).concat(n,'"'),attr:null,meta:null,renderEnd:function(t){this.elements=t},dispose:function(){this.elements&&(this.elements.length=0)}}}function N(t,n,e,r,i){if(null==n)return null;for(var o,l,s,u,a=n.length,c=-1;++c<a;)if("default"===(o=n[c]).tagName)u=o;else if("case"!==o.tagName)sn("<mask:switch> Case expected",o.tagName);else if(l=o.expression){if(cn(l,e,r,i)==t){s=o;break}}else sn("<mask:switch:case> Expression expected");return null!=(s=null==s?u:s)?s.nodes:null}function A(t,n){for(var e=0;e<t.length;e++)t[e].style.display=n?"":"none"}u=null,Z.if={getNodes:s,render:function(t,n,e,r,i,o){var l;Re(t.expression)===Ie?null!=(l=s(t,n,e,i))&&Rt(l,n,e,r,i,o):(l=new(null!=u?u:u=$t["+if"])(t,n,e,r,i,o),T(i,l),l.render())}},C="for..of::item",E="for..in::item",Z.for={render:function(t,n,e,r,i,o){y(t.expression);var l=cn(c[3],n,e,i);null!=l&&p(l,c,t.nodes,n,e,r,i,o)},build:p,parseFor:y,createForNode:O,getNodes:h,getHandler:function(t,n){return t!==C&&t!==E?null:d(t,n)}},$t[C]=t(C),$t[E]=t(E),c=["","","in",""],i="each::item",f=Z.each={render:function(t,n,e,r,i,o){n=cn(t.expression,n,e,i);null!=n&&Rt(f.getNodes(t,n),n,e,r,i,o)},getNodes:function(t,n){for(var e=n.length,r=new Array(e),i=t.nodes,o="."===t.expression?'."':"("+t.expression+')."',l=0;l<e;l++)r[l]=_(i,n[l],o,l);return r},getHandler:function(t,n){return t!==i?null:k(n)},createEachNode:_},Z.with={render:function(t,n,e,r,i,o){n=cn(t.expression,n,e,i);null==n&&Ne("Value is undefined",t),Rt(t.nodes,n,e,r,i,o)}},Z.switch={render:function(t,n,e,r,i,o){t=N(cn(t.expression,n,e,i),t.nodes,n,e,i);null!=t&&Rt(t,n,e,r,i,o)},getNodes:N},Z.visible={toggle:A,render:function(t,n,e,r,i,o){var l=[];Rt(t.nodes,n,e,r,i,l),S(o,l),A(l,cn(t.expression,n,e,i))}},Z.repeat={render:function(t,n,e,r,i,o){var l=cn,s=t.expression,u=s.split(".."),a=+l(u[0]||"",n,e,i),c=+l(u[1]||"",n,e,i);if(a!=a||c!=c)un("Repeat attribute(from..to) invalid",s);else{for(var f,p,h=t.nodes,d=[],v=a-1;++v<c;)d.push((f="repeat::item",p=v,{type:an.COMPONENT,compoName:f,attr:{},nodes:h,model:n,container:r,parent:i,index:p,scope:{index:p}}));l=[];Rt(d,n,e,r,i,l),S(o,l)}}}}(),!function(){var a,u,s,o,c,h,l,F,d,v,m,t,p,P,g,D,L,y,f,b,x,w,_,B,k,N,C,E,O,A,S,T,U,j,H,n,e,r,i;function V(t,n,e){if(null==t)return null;for(var r,i=t.length,o=-1;++o<i;)if(null!=(r=t[o])&&null!=(r=r(n,e)))return Zt(r)?{message:r,actual:n}:(null==r.actual&&(r.actual=n),r)}function G(t,n,e){return null!=t&&"function"==typeof t[n]||(un("BindingProvider. Controllers accessor.",e,"should be a function. Property:",n),!1)}function I(t,n,e,r){this.model=t,this.element=n,this.ctr=e,this.validations=null,this.ctx=null,this.dismiss=0,this.log=!1,this.locked=!1,this.domSupportsDefault=!0,this.domWay=h.domWay,this.objectWay=h.objectWay,null==r&&(r="dual",":bind"!==(t=e.compoName)&&"bind"!==t||(r="single"));var i=e.attr,t=(this.owner=e.parent,this.bindingType=r,this.value=i.value,this.property=i.property,this.domSetter=i["dom-setter"]||i.setter,this.domGetter=i["dom-getter"]||i.getter,this.objSetter=i["obj-setter"],this.objGetter=i["obj-getter"],this.mapToObj=i["map-to-obj"],this.mapToDom=i["map-to-dom"],this.changeEvent=i[m]||"change",e.node.parent.tagName===this.owner.compoName),o="dom-supports-default",l=i[o];switch(this.domSupportsDefault=null!=l?l===o||cn(l):!t,this.typeOf=i.typeof||null,!0){case v in i:this.domListenerType="signal";break;case m in i:this.domListenerType="event";break;case t&&"property"in i:this.domListenerType="observe"}if(t&&("observe"===this.domListenerType?this.domWay=h.domModelWay:!1==(1===n.nodeType&&("INPUT"===n.tagName||"TEXTAREA"===n.tagName))&&(null==this.domSetter&&(this.domSetter="setValue"),null==this.domGetter&&(this.domGetter="getValue"),null==i[v]&&(i[v]="input"),this.domListenerType="signal")),null==this.domListenerType&&(this.domListenerType="event"),null==this.property&&null==this.domGetter)switch(n.tagName){case"INPUT":var s,u=n.getAttribute("type");if("checkbox"===u){this.property="element.checked";break}if("radio"===u){this.domWay=h.RADIO.domWay;break}"date"===u||"time"===u||"month"===u?(s=h[u.toUpperCase()],this.domWay=s.domWay,this.objectWay=s.objectWay):"number"===u&&(this.typeOf="Number"),this.changeEvent=i[m]||"change,input",this.property="element.value";break;case"TEXTAREA":this.property="element.value";break;case"SELECT":this.domWay=n.multiple?h.SELECT_MULT:h.SELECT;break;default:this.property="element.innerHTML"}if(i.log&&(this.log=!0,"log"!==i.log&&(this.logExpression=i.log)),i["x-signal"])for(var a=(c=d(i["x-signal"],null,"dom")).length;-1<--a;)"dom"!==(f=(p=c[a])&&p.type)&&"object"!==f?un("Signal typs is not supported",p):this["signal_"+f+"Changed"]=p.signal;if(i["x-pipe-signal"])for(var c,f,a=(c=d(i["x-pipe-signal"],!0,"dom")).length;-1<--a;)"dom"!==(f=(p=c[a])&&p.type)&&"object"!==f?un("Pipe type is not supported",p):this["pipe_"+f+"Changed"]=p;var p,o=i[v],l=(null!=o&&(this.slots={},t=(l=e.parent).parent,(l.parent=this).parent=t,this.slots[o]=function(t,n){this.domChanged(t,n)}),i["object-pipe-slot"]||i["x-pipe-slot"]),t=(l&&(o=(t=l).indexOf("."),l=t.substring(0,o),p=t.substring(o+1),this.pipes={},this.pipes[l]={},this.pipes[l][p]=function(){this.objectChanged()},pn.pipe.addController(this)),i.expression||e.expression);if(t)return this.expression=t,void(null==this.value&&"single"!==r&&("string"==typeof(o=Pe(this.expression))?this.value=o:sn("Please set value attribute in DualBind Control.")));this.expression=this.value}function M(){}function $(){}function R(){}function W(){}function z(t,n,e,r,i){if(S=U.getNodes(t,n,e,r,i),(T=null)!=S){for(var o=n.length,l=-1;++l<o&&n[l].nodes!==S;);T=l===o?null:l}}function q(t){this.expr=t.expression,this.nodes=t.nodes}function K(t){this.expr=t.expression,this.nodes=t.nodes}function X(t,n,e,r,i){n=Fe(n,e,null,r),e=n.shift();null==e||null==e[t]?un("Method is undefined on observable: "+t):(n.push(i),e[t].apply(e,n))}function Y(t,n,e){return t?null==n||""===n?t+" "+e:t.replace(n,e):e}function Q(t,n,e,r,i,o){if("node"===t)return l=e,function(t){l.textContent=t};var l,s,u,a,c,f,p,h,d,v,m,g,y,b,x;if("attr"===t){switch(i){case"value":case"disabled":case"checked":case"selected":case"selectedIndex":if(i in e)return c=e,f=i,p=r,function(t){switch(typeof c[f]){case"boolean":return void(p=c[f]=!!t);case"number":return void(p=c[f]=Number(t));case"string":return void(p=c[f]=Y(c[f],p,t));default:return void sn("Unsupported elements property type",f)}}}return s=e,u=i,a=r,function(t){var n=Y(s.getAttribute(u),a,t);null==n||""===n?s.removeAttribute(u):s.setAttribute(u,n),a=t}}if("prop"===t)return h=e,d=i,function(t){en(h,d,t)};if("compo-attr"===t)return v=o,m=i,g=r,function(t){var n;g!==t&&(g=t,n=v.setAttribute,Xt(n)?n.call(v,m,t):v.attr[m]=t)};if("compo-prop"===t)return y=o,b=i,x=r,function(t){x!==t&&en(y,b,x=t)};throw Error("Unexpected binder type: "+t)}function J(t,n,e,r,i,o,l,s){var u,a="compo-attr"===s||"compo-prop"===s?o.parent:o,s=Q(s,0,i,t,l,o);if(De(n).observe)return u=t.subscribe(s),void pn.attach(o,"dispose",function(){u.unsubscribe()});var c=$n(n,e,r,a,s);jn(n,e,r,a,c),pn.attach(o,"dispose",function(){In(n,e,a,c)})}Se("xx-visible",function(t,n,e,r,i,o){var l=$n(n,e,r,o,function(t){i.style.display=t?"":"none"});jn(n,e,r,o,l),pn.attach(o,"dispose",function(){In(n,e,o,l)}),cn(n,e,r,o,t)&&(i.style.display="none")}),a=function(t,n,e,r,i){t=cn(t,n,e,r,i);return null==t?"":t},Se("x-toggle","client",function(n,t,e,r,i,o){var l=t.substring(0,t.indexOf(":")),s=t.substring(l.length+1),u=Pe(s);"string"!=typeof u&&(u=u[0]),pn.Dom.addEventListener(i,l,function(){var t=a(s,e,r,o,n);en(e,u,t)})}),Se("x-class-toggle","client",function(t,n,e,r,i){var o=n.substring(0,n.indexOf(":")),l=n.substring(o.length+1).trim();pn.Dom.addEventListener(i,o,function(){hn(i).toggleClass(l)})}),s="-validate__invalid",u={getFnFromModel:function(n,e){var r=function t(n,e){if(!1===Yt(n))return null;var r=n.Validate;if(null!=r){var i=null;if(Xt(i=r))return i;if(Xt(i=r[e]))return i}r=e.indexOf(".");if(-1!==r)return t(n[e.substring(0,r)],e.substring(r+1));return null}(n,e);return null!=r?function(){var t=r.apply(n,arguments);return null==t?null:Zt(t)?{message:t,property:e,ctx:n}:(t.property=e,t.ctx=n,t)}:null},getFnByName:function(e,t,r){var n=st[e];if(null==n)return un("Invalid validator",e,"Supports:",Object.keys(st)),null;var i=n(t);return function(t,n){t=i(t,n);return null==t||!0===t?null:!1===t?r||"Check failed: `"+e+"`":Zt(t)&&0!==t.length?t:null}},validate:V,validateUi:function(t,n,e,r,i){var o,l,t=V(t,n,e);return null!=t?(n=r,o=i,e=(e=t).message||e,(l=0===(l=hn(n).next("."+s)).length?hn("<div>").addClass(s).html("<span></span><button>&otimes;</button>").insertAfter(n):l).children("button").off().on("click",function(){l.hide(),o&&o()}).end().children("span").text(e).end().show(),t):(hn(r).next("."+s).hide(),null)}},st={match:function(n){return function(t){return new RegExp(n).test(t)}},unmatch:function(n){return function(t){return!new RegExp(n).test(t)}},minLength:function(n){return function(t){return t.length>=parseInt(n,10)}},maxLength:function(n){return function(t){return t.length<=parseInt(n,10)}},check:function(n,e){return function(t){return a("x"+n,e.model,{x:t},e)}}},ut=function(t,n){st[t]=n},l=function(t){if(null==t||""===t)return null;var n=t,e=typeof t;return"string"==e&&(n=new Date(t),F.test(n)&&-1===t.indexOf("Z")&&t.setMinutes(t.getTimezoneOffset())),"number"==e&&(n=new Date(t)),!1===isNaN(n)&&"function"==typeof n.getFullYear?n:null},F=/^\d{4}\-\d{2}/,i=function(e){return function(t,n){n=l(n);t.element.value=null==n?"":e(n)}},h={objectWay:e={get:function(t,n){var e=t.objGetter;if(null==e)return cn(n,t.model,t.ctx,t.ctr);var r=t.ctr.parent,i=t.model;return Mn(e,t.model,t.ctx,r,[n,i,r])},set:function(t,n,e,r){var i,o=r.objSetter;{if(null!=o)return t=r.ctr.parent,i=r.model,Mn(o,r.model,r.ctx,t,[e,n,i,t]);en(t,n,e)}}},domWay:t={get:function(t){var n=t.domGetter;if(null==n)return nn(t,t.property);var e=t.ctr.parent;return!1===G(e,n,"Getter")?null:e[n](t.element)},set:function(t,n){var e,r=t.domSetter;null==r?en(t,t.property,n):!1!==G(e=t.ctr.parent,r,"Setter")&&e[r](n,t.element)}},domModelWay:{get:function(t){return nn(t.owner,t.property)},set:function(t,n){en(t.owner,t.property,n)}},SELECT:{get:function(t){var t=t.element,n=t.selectedIndex;if(-1===n)return"";t=t.options[n],n=t.getAttribute("value");return null==n?t.getAttribute("name"):n},set:function(t,n){for(var e,r,i=t.element,o=i.options,l=o.length,s=0;s<l;s++)if((r=null==(r=(e=o[s]).getAttribute("value"))?e.getAttribute("name"):r)==n)return void(i.selectedIndex=s);sn("Value is not an option",n)}},SELECT_MULT:{get:function(t){return se(t.element.selectedOptions,function(t){return t.value})},set:function(i,t){zt(i.element.options,function(t){t.selected=!1}),null!=t&&(t=Jt(t)?t:[t],zt(t,function(t){for(var n=i.element.options,e=n.length,r=-1;++r<e;)n[r].value==t&&(n[r].selected=!0);sn("Value is not an option",t)}))}},DATE:{domWay:{get:t.get,set:function(t,n){var e,n=l(n);t.element.value=null==n?"":(n=(t=n).getFullYear(),e=t.getMonth()+1,t=t.getDate(),(n+"").padStart(4,"0")+"-"+(e<10?"0":"")+e+"-"+(t<10?"0":"")+t)}},objectWay:{get:e.get,set:(r=function(i){return function(t,n,e){e=l(e);if(null!=e){var r=nn(t,n);if(null!=r)return null==r.getFullYear||isNaN(r)?(r=l(r)||e,i(r,e),void en(t,n,r)):void i(r,e);en(t,n,e)}}})(function(t,n){var e=n.getTimezoneOffset(),n=(t.setFullYear(n.getFullYear()),t.setMonth(n.getMonth()),t.setDate(n.getDate()),e-t.getTimezoneOffset());0!=n&&(e=n/60|0,t.setHours(t.getHours()+e))})}},TIME:{domWay:{get:t.get,set:i(function(t){var n=t.getHours(),t=t.getMinutes();return n+":"+(t<10?"0":"")+t})},objectWay:{get:e.get,set:r(function(t,n){t.setHours(n.getHours()),t.setMinutes(n.getMinutes()),t.setSeconds(n.getSeconds())})}},MONTH:{domWay:{get:t.get,set:i(function(t){var n=t.getFullYear(),t=t.getMonth()+1;return n+"-"+(t<10?"0":"")+t})},objectWay:{get:e.get,set:r(function(t,n){t.setFullYear(n.getFullYear()),t.setMonth(n.getMonth())})}},RADIO:{domWay:{get:function(t){t=t.element;return t.checked?t.value:null},set:function(t,n){t=t.element;t.checked=t.value===n}}}},d=function(t,n,e){for(var r,i,o=t.split(";"),l=[],s=0,u=o.length;s<u;s++)1!==(i=o[s].split(":")).length&&2!==i.length?un('Too much ":" in a signal def.',o[s]):(r=2===i.length?i[0]:e,null!=(i=function(t,n,e){if(!0!==e)return{signal:t,type:n};e=t.indexOf(".");return-1!==e?{signal:t.substring(e+1),pipe:t.substring(0,e),type:n}:(un("No pipe name in a signal",t),null)}(i[2===i.length?1:0].trim(),r,n))&&l.push(i));return l},o={},v="dom-slot",m="change-event",I.prototype.dispose=function(){null!=this.binder&&In(this.expression,this.model,this.ctr,this.binder),null!=this.domObserveBinder&&In(this.property,this.ctr,this.ctr,this.domObserveBinder)},I.prototype.objectChanged=function(t){var n;0<this.dismiss--||((n=!0===this.locked)&&sn("Concurrent change detected",this),this.locked=!0,null!=t&&null==this.objGetter||(t=this.objectWay.get(this,this.expression)),null!=this.mapToDom&&(t=Mn(this.mapToDom,this.model,null,this.ctr,[t])),this.domWay.set(this,t),this.log&&console.log("[BindingProvider] objectChanged -",t),!1==n&&(null!=(n=this.signal_objectChanged)&&pn.signal.emitOut(this.ctr,n,this.ctr,[t]),null!=(n=this.pipe_objectChanged)&&pn.pipe(n.pipe).emit(n.signal)),this.locked=!1)},I.prototype.domChanged=function(t,n){if(!0===this.locked)sn("Concurance change detected",this);else{this.locked=!0,null==n&&(n=this.domWay.get(this));var e,r,i=this.typeOf;if(null!=i)switch(i){case"Number":case"number":n=Number(n);break;case"Boolean":case"boolean":if("boolean"==typeof n)break;if("string"==typeof n){if("true"===n||"1"===n||"yes"===n){n=!0;break}if("false"===n||"0"===n||"no"===n){n=!1;break}}n=Boolean(n);break;default:n=(0,window[i])(n)}null!=this.mapToObj&&(n=Mn(this.mapToObj,this.model,null,this.ctr,[n])),null==this.validate(n)&&(this.dismiss=1,null!=(e=ie(this.value,this.model,null,this.ctr.parent))&&(r=e[0],e=e[1],this.objectWay.set(r,e,n,this)),this.dismiss=0,this.log&&console.log("[BindingProvider] domChanged -",n),null!=this.signal_domChanged&&pn.signal.emitOut(this.ctr,this.signal_domChanged,this.ctr,[n]),null!=this.pipe_domChanged&&(r=this.pipe_domChanged,pn.pipe(r.pipe).emit(r.signal))),this.locked=!1}},I.prototype.addValidation=function(t){null==this.validations&&(this.validations=[]),Qt(t)?this.validations=this.validations.concat(t):this.validations.push(t)},I.prototype.validate=function(t){var n=this.validations,e=this.ctr,r=this.element;if(null==n||0===n.length)return null;t=0!==arguments.length?t:this.domWay.get(this);return u.validateUi(n,t,e,r,this.objectChanged.bind(this))},I.create=function(t,n,e,r){var i=e.attr.bindingProvider,i=null==i?null:o[i];return"function"==typeof i?new i(t,n,e,r):(t=new I(t,n,e,r),null!=i&&rn(t,i),t)},I.bind=function(t){var n=t,t=n.expression,e=n.model,r=n.objectChanged=n.objectChanged.bind(n);if(n.binder=$n(t,e,n.ctx,n.ctr,r),jn(t,e,n.ctx,n.ctr,n.binder),"dual"===n.bindingType){var i=n.domChanged.bind(n);switch(n.domListenerType){case"event":var o=n.element,l=n.changeEvent,s=pn.Dom.addEventListener;if(-1!==l.indexOf(",")){for(var u=l.split(","),a=0;a<u.length;a++)s(o,u[a].trim(),i);break}s(o,l,i);break;case"observe":n.domObserveBinder=i,jn(n.property,n.owner,n.ctx,null,i)}if(n.domSupportsDefault&&null==n.objectWay.get(n,n.expression))return setTimeout(function(){n.domWay.get(n)&&n.domChanged()}),n}return n.objectChanged(),n},c=I,It(":visible",M),M.prototype={constructor:M,refresh:function(t,n){n.style.display=cn(this.attr.check,t)?"":"none"},renderStart:function(t,n,e){this.refresh(t,e),this.attr.bind&&Sn(t,this.attr.bind,this.refresh.bind(this,t,e))}},t=ln({attr:null,element:null,validators:null,constructor:function(){this.validators=[]},renderStart:function(t,n,e){this.element=e;e=this.attr.value;e&&null!=(t=u.getFnFromModel(t,e))&&this.validators.push(t)},validate:function(t,n,e){var n=null==n?this.element:n,r=(0===arguments.length&&(t=nn(this.model,this.attr.value)),0===this.validators.length&&this.initValidators(),this.validators),i=this.attr.silent?"validate":"validateUi";return u[i](r,t,this,n,e)},initValidators:function(){var t,n,e=this.attr,r=this.attr.message,i=null==r;for(t in i&&(r="Invalid value of `"+this.attr.value+"`"),e){switch(t){case"message":case"value":case"getter":case"silent":continue}t in st==!1?un("Unknown Validator:",t,this):null!=(n=u.getFnByName(t,e[t],i?r+" Validation: `"+t+"`":r))&&this.validators.push(n)}}}),It(":validate",t),It(":validate:message",pn.create({template:'div.-validate-invalid { span > "~[bind:message]" button > "~[cancel]" }',onRenderStart:function(t){(t="string"==typeof t?{message:t}:t).cancel||(t.cancel="cancel"),this.model=t},compos:{button:"$: button"},show:function(t,n){var e=this;this.model.message=t,this.compos.button.off().on(function(){e.hide(),n&&n()}),this.$.show()},hide:function(){this.$.hide()}})),It(":validate:group",$),$.prototype={constructor:$,validate:function(){for(var t=function t(n,e){void 0===e&&(e=[]);if(null==n.components)return e;var r=n.components;for(var i,o=0,l=r.length;o<l;o++)"validate"===(i=r[o]).compoName?e.push(i):t(i,e);return e}(this),n=0,e=t.length;n<e;n++)if(!t[n].validate())return!1;return!0}},It(":bind",R),It("bind",R),R.prototype={constructor:R,renderEnd:function(t,n,e,r){this.provider=c.create(n,r,this,"single"),c.bind(this.provider)},dispose:function(){this.provider&&"function"==typeof this.provider.dispose&&this.provider.dispose()}},t=ln({renderEnd:function(t,n,e,r){this.provider=c.create(n,r,this);var i=this.components;if(null!=i)for(var o,l=i.length,s=-1;++s<l;)":validate"===(o=i[s]).compoName&&this.provider.addValidation(o.validations);null==this.attr["no-validation"]&&null!=(r=u.getFnFromModel(n,this.provider.value))&&this.provider.addValidation(r),c.bind(this.provider)},dispose:function(){var t=this.provider&&this.provider.dispose;null!=t&&t.call(this.provider)},validate:function(){return this.provider&&this.provider.validate()},handlers:{attr:{"x-signal":function(){}}}}),It(":dualbind",t),It("dualbind",t),O=function(t,n,e){t=t.placeholder;null==t&&(t=pe.createComment(""),e.appendChild(t)),n.placeholder=t},function(){function l(t,n){t.style.display=n?"":"none"}var s;function t(t,n){null!=n&&(n.style.display=t?"":"none")}A=function(t,n){if(null!=t)if(Jt(t))for(var e=t,r=n,i=e.length,o=-1;++o<i;)l(e[o],r);else l(t,n)},f=function(t){var n=pe.createComment("");return t.appendChild(n),n},t.bind(null,!0),t.bind(null,!1),s=function(t,n){return n.parentNode.insertBefore(t,n)},function(){var a=this&&this.__spreadArray||function(t,n,e){if(e||2===arguments.length)for(var r,i=0,o=n.length;i<o;i++)!r&&i in n||((r=r||Array.prototype.slice.call(n,0,i))[i]=n[i]);return t.concat(r||Array.prototype.slice.call(n))},r=(y=function(t,i,o,l,s,n){if("."===t)null!=i&&Dn(i,s);else{var u=t;if(Re(u)===$e){t=wn(u,i,o,l);if(!0===n&&void 0!==t.value)return void s(t.value);if(null!=t&&t.subscribe)return t.subscribe(s,null,n)}if(!0!==n)return c(Sn,u,i,l,e),e(),new r(u,i,l,e);e()}function e(t){for(var n=[],e=1;e<arguments.length;e++)n[e-1]=arguments[e];var r=cn(u,i,o,l);s.apply(void 0,a([r],n,!1))}},t.prototype.unsubscribe=function(){var t,n,e,r;t=this.ast,n=this.model,e=this.ctr,r=this.cb,"."===t?null!=n&&Ln(n,r):c(Tn,t,n,e,r)},t);function t(t,n,e,r){this.ast=t,this.model=n,this.ctr=e,this.cb=r}function c(t,n,e,r,i){n=Pe(n,e,null,r);if(null==n)return null;if("string"==typeof n)return f(t,e,r,n,i),1;for(var o=n,l=o.length,s=-1,u=0;++s<l;){var a=o[s];if("string"==typeof a){if(95===a.charCodeAt(0)&&46===a.charCodeAt(0))continue}else if("object"==typeof a&&"_"===a.ref)continue;f(t,e,r,a,i),u++}return u}function f(t,n,e,r,i){r=ie(r,n,null,e);null!=r&&(n=r[0],e=r[1],null!=n&&t(n,e,i))}}();var u=this&&this.__spreadArray||function(t,n,e){if(e||2===arguments.length)for(var r,i=0,o=n.length;i<o;i++)!r&&i in n||((r=r||Array.prototype.slice.call(n,0,i))[i]=n[i]);return t.concat(r||Array.prototype.slice.call(n))},a=(Object.defineProperty(n.prototype,"busy",{get:function(){for(var t=0;t<this.switch.length;t++){var n=this.switch[t];if(!0===(null==n?void 0:n.busy))return!0}return!1},enumerable:!1,configurable:!0}),n.prototype.runAll=function(){this.index=0,this.cursor=this.node,this.checkIFNode()},n.prototype.initialize=function(t){for(;this.index<t&&this.moveCursorNext(););return this.createSwitch(t)},n.prototype.dispose=function(){this.disposed=!0,this.subscriptions.forEach(function(t){return null==t?void 0:t.unsubscribe()})},n.prototype.checkIFNode=function(){var t=this.index,n=this.switch[t];if(null!=n)switch(n.type){case Ie:var e=0===t?n.result:this.evalSwitchCurrent();return void this.onSwitchResult(null,e);case Me:case $e:if(!1===n.busy)return void this.onSwitchResult(null,n.result)}this.createSwitch(t)},n.prototype.runSwitch=function(t,n){var e=this.switch[this.index];return e.result=n,e.busy=!1,t?(this.onResolved(),void this.cb(t)):n?(this.onResolved(),void this.cb(null,e.node,this.index)):!1===this.moveCursorNext()?(this.onResolved(),void this.cb(null,null,-1)):null==(t=this.cursor.expression)||""===t?(this.onResolved(),void this.cb(null,this.cursor,this.index)):void this.checkIFNode()},n.prototype.onSwitchResult=function(t,n){t?this.cb(t):this.runSwitch(null,n)},n.prototype.onChanged=function(t,n,e){this.disposed||((n=this.switch[n]).result=e,n.busy=!1,this.runAll())},n.prototype.createSwitch=function(n){var e=this,t=this.evalSwitchCurrent(),r=this.switch[n]={busy:!1,type:Ie,node:this.cursor,value:t,error:null,result:null};return ve(t)&&t.kind!==Ft.Promise?(r.type=$e,void 0!==t.value?this.onSwitchResult(null,t.value):r.busy=!0,this.subscriptions.push(t.subscribe(function(t){return e.onChanged(null,n,t)},this.onChanged))):de(t)?(r.busy=!0,r.type=Me,t.then(function(t){return e.onChanged(null,n,t)},this.onChanged)):0===n&&!0!==me?this.subscriptions.push(y(this.cursor.expression,this.model,this.ctx,this.ctr,function(t){e.onChanged(null,n,t)})):this.onSwitchResult(null,t),r},n.prototype.evalSwitchCurrent=function(){return cn(this.cursor.expression,this.model,this.ctx,this.ctr,this.node)},n.prototype.moveCursorNext=function(){var t=this.cursor.nextSibling;return"else"===(null==t?void 0:t.tagName)&&(this.index++,this.cursor=t,!0)},n.prototype.onResolved=function(){me&&0<this.subscriptions.length&&this.subscriptions.forEach(function(t){return null==t?void 0:t.unsubscribe()})},n);function n(t,n,e,r,i){this.node=t,this.model=n,this.ctx=e,this.ctr=r,this.cb=i,this.index=0,this.cursor=null,this.switch=[],this.subscriptions=[],this.disposed=!1,this.runSwitch=this.runSwitch.bind(this),this.onChanged=this.onChanged.bind(this),this.onSwitchResult=this.onSwitchResult.bind(this),this.cursor=t}function e(t,n,e,r,i,o){this.node=t,this.model=n,this.ctx=e,this.el=r,this.ctr=i,this.children=o,this.compoName="+if",this.meta={serializeNodes:!0},this.attr=null,this.placeholder=null,this.index=-1,this.Switch=[]}e.prototype.render=function(){var r=this;this.placeholder=f(this.el),this.obs=new a(this.node,this.model,this.ctx,this.ctr,function(t,n,e){return r.show(t,n,e)}),this.obs.runAll(),this.obs.busy&&(this.resumeFn=Be.pause(this,this.ctx))},e.prototype.renderEnd=function(t,n,e,r,i){var o=this,l=null!=(l=null==(l=this.attr)?void 0:l["switch-index"])?l:0,l=(this.index=Number(l),this.placeholder=null!=(l=this.placeholder)?l:f(this.el),this.obs=new a(this.node,this.model,this.ctx,this.ctr,function(t,n,e){return o.show(t,n,e)}),this.obs.initialize(this.index));this.Switch[this.index]={node:l.node,elements:t}},e.prototype.show=function(t,n,e){var r,i=this.index,o=this.Switch;i!==e&&(-1<i&&i<o.length&&A(o[i].elements,!1),-1===e?this.index=-1:(null==(i=o[this.index=e])&&(o[e]=i={elements:null,node:n}),null!=i.elements?A(i.elements,!0):(n="define"===(e=null==(o=i.node.parent)?void 0:o.tagName)||"let"===e,o=i.node.nodes,e=pe.createDocumentFragment(),r={components:[],parent:this.ctr},o=et(o,this.model,this.ctx,e,r),s(e,this.placeholder),i.elements=o,rt(r),nt.apply(void 0,u([this.ctr],r.components,!1)),n&&null!=(e=this.ctr.$)&&e.add(o),null!=this.resumeFn&&(this.resumeFn(),this.resumeFn=null))))},e.prototype.dispose=function(){var t;null!=(t=this.obs)&&t.dispose()},e.prototype.serializeNodes=function(t){for(var n=[t];null!=(t=t.nextSibling)&&"else"===t.tagName;)n.push(t);return We(n)},It("+if",e)}(),function(){!function(){function n(t){var n=t.parentNode;return null==n?t:n.removeChild(t)}var r,t;function e(){return null!==t&&t.apply(this,arguments)||this}x=function(t){tt(t,n)},w=function(t,n){return n.parentNode.insertBefore(t,n.nextSibling)},_=function(t,n){return n.parentNode.insertBefore(t,n)},B=function(t,n,e,r){if(null==t.components)return w(e,null!=r?r:t.placeholder);var i,o=t.components,l=null,s=!0,u=o.length,a=n-1;if(null==l)for(;++a<u;)if(null!=(i=o[a].elements)&&0!==i.length){l=i[0];break}if(null==l)for(s=!1,a=n<u?n:u;-1<--a;)if(null!=(i=o[a].elements)&&0!==i.length){l=i[i.length-1];break}return null==l&&(l=r||t.placeholder),(s?_:w)(e,l)},k=function(t,n,e){var r=pe.createDocumentFragment(),i=new Ue(t.ctx);t.elements=et(t.nodes,e||t.model,i,r,t),_(r,n),E(t,i)},N=function(t,n){if(null==t)return!1;null!=t.elements&&(x(t.elements),t.elements=null),pn.dispose(t);n=n&&n.components||t.parent&&t.parent.components;return null==n?(un("Parent Components Collection is undefined"),!1):Bt(n,t)},C=function(t){var n=t.elements,e=(null!=n&&(x(n),t.elements=null),t.components);if(null!=e){for(var r=e.length,i=-1;++i<r;)pn.dispose(e[i]);e.length=0}},E=function(t,n){null==n||"object"!=typeof n||!0!==n.async?pn.signal.emitIn(t,"domInsert"):n.done(function(){pn.signal.emitIn(t,"domInsert")})},function(){var f=this&&this.__spreadArray||function(t,n,e){if(e||2===arguments.length)for(var r,i=0,o=n.length;i<o;i++)!r&&i in n||((r=r||Array.prototype.slice.call(n,0,i))[i]=n[i]);return t.concat(r||Array.prototype.slice.call(n))};p=function(t){for(var n=t.length,e=-1;++e<n;){var r=t[e];switch(typeof r){case"string":case"number":case"boolean":t[e]=Object(r)}}},P=function(t,n){for(var e=t.components,r=0,i=e.length,o=0,l=null,s=null,u=null,a=pe.createDocumentFragment(),c=[];r<i;r++)if(null!=(u=e[r]).elements&&0!==u.elements.length)for(o=0,l=u.elements.length;o<l;o++)(s=u.elements[o]).parentNode.removeChild(s);t:for(o=0,l=n.length;o<l;o++){for(r=0;r<i;r++)if(n[o]===t._getModel(e[r])){c[o]=e[r];continue t}console.warn("No Model Found for",n[o])}for(r=0,i=c.length;r<i;r++)if(null!=(u=c[r]).elements&&0!==u.elements.length)for(o=0,l=u.elements.length;o<l;o++)s=u.elements[o],a.appendChild(s);t.components=t.components=c,_(a,t.placeholder)},g=function(t,n,e,r,i){var o=null!=(u=t.components)?u:t.components=[];if(null!=n&&null!=e){var l=n,s=n+e;for(s>o.length&&(s=o.length);l<s;l++)N(o[l],t)&&(l--,s--)}if(null!=r&&i&&i.length){var l=o.length,u=t.build(i,null,null),a=o.splice(l);B(t,r,u,t.placeholder),o.splice.apply(o,f([r,0],a,!1));for(var c=0;c<a.length;c++)pn.signal.emitIn(a[c],"domInsert")}},D=function(t,n){for(var e=t.components,r=e.length;-1<--r;){var i=e[r];-1!==n.indexOf(i.model)&&N(i,t)}}}(),function(){var r=this&&this.__spreadArray||function(t,n,e){if(e||2===arguments.length)for(var r,i=0,o=n.length;i<o;i++)!r&&i in n||((r=r||Array.prototype.slice.call(n,0,i))[i]=n[i]);return t.concat(r||Array.prototype.slice.call(n))};function t(t,n,e,r,i,o){this.node=t,this.model=n,this.ctx=e,this.el=r,this.ctr=i,this.children=o,this.rendered=!1,this.resumeFn=null,this.meta={serializeNodes:!0},this.refresh=this.refresh.bind(this),this.onChanged=this.onChanged.bind(this)}t.prototype.serializeNodes=function(t){return We(t)},t.prototype.render=function(){this._beforeRender(),this.placeholder=f(this.el),this.subscription=y(this._getExpression(),this.model,this.ctx,this.ctr,this.onChanged,!!me),!1===this.rendered&&(this.resumeFn=Be.pause(this,this.ctx))},t.prototype.renderEnd=function(t,n,e,r,i){null!=this.placeholder&&null==this.subscription&&(this.rendered=!0),null==this.placeholder&&(this.placeholder=f(this.el)),this._bootstrap(),null==this.subscription&&(this.subscription=y(this._getExpression(),this.model,this.ctx,this.ctr,this.onChanged,!!me))},t.prototype.onChanged=function(t){for(var n=[],e=1;e<arguments.length;e++)n[e-1]=arguments[e];this.rendered?this.refresh.apply(this,r([t],n,!1)):(Qt(t)&&p(t),this.build(t,this.placeholder),this.rendered=!0,null!=this.resumeFn&&(this.resumeFn(),this.resumeFn=null))},t.prototype.dispose=function(){var t;null!=(t=this.subscription)&&t.unsubscribe()},t.prototype.append=function(t,n){null!=n&&(n===this.placeholder?w(t,this.placeholder):n.appendChild(t))},L=t}(),(this&&this.__extends||(r=function(t,n){return(r=Object.setPrototypeOf||{__proto__:[]}instanceof Array&&function(t,n){t.__proto__=n}||function(t,n){for(var e in n)Object.prototype.hasOwnProperty.call(n,e)&&(t[e]=n[e])})(t,n)},function(t,n){if("function"!=typeof n&&null!==n)throw new TypeError("Class extends value "+String(n)+" is not a constructor or null");function e(){this.constructor=t}r(t,n),t.prototype=null===n?Object.create(n):(e.prototype=n.prototype,new e)}))(e,t=L),e.prototype.refresh=function(t,n,e,r){if(null==n){var i=this.components;if(null!=i){for(var o=i.length,l=-1;++l<o;)N(i[l],this)&&(l--,o--);i.length=0}var s=this.build(t,null,null);null!=s&&(_(s,this.placeholder),tt(this.components,E))}else{var u=t;switch(p(t),n){case"push":g(this,null,null,u.length-1,u.slice(u.length-1));break;case"pop":g(this,u.length,1);break;case"unshift":g(this,null,null,0,u.slice(0,1));break;case"shift":g(this,0,1);break;case"splice":var a=e[0],c=1===e.length?this.components.length:e[1],f=2<e.length?u.slice(e[0],e.length-2+e[0]):null;g(this,a,c,a,f);break;case"sort":case"reverse":P(this,u);break;case"remove":null!=r&&0<r.length&&D(this,r)}}},b=e}();var r,t,n=this&&this.__extends||(r=function(t,n){return(r=Object.setPrototypeOf||{__proto__:[]}instanceof Array&&function(t,n){t.__proto__=n}||function(t,n){for(var e in n)Object.prototype.hasOwnProperty.call(n,e)&&(t[e]=n[e])})(t,n)},function(t,n){if("function"!=typeof n&&null!==n)throw new TypeError("Class extends value "+String(n)+" is not a constructor or null");function e(){this.constructor=t}r(t,n),t.prototype=null===n?Object.create(n):(e.prototype=n.prototype,new e)}),i=Z.for;function e(){return null!==t&&t.apply(this,arguments)||this}n(e,t=b),e.prototype._beforeRender=function(){var t=i.parseFor(this.expression),n=t[0],e=t[1],r=t[2],t=t[3];this.prop1=n,this.prop2=e,this.type=r,this.expr=t},e.prototype._getModel=function(t){return t.scope[this.prop1]},e.prototype._getExpression=function(){return this.expr},e.prototype._bootstrap=function(){this._beforeRender()},e.prototype.getHandler=function(t,n){return i.getHandler(t,n)},e.prototype.build=function(t,n,e){void 0===e&&(e=this.children);t=i.getNodes(this.node.nodes,t,this.prop1,this.prop2,this.type),t=Rt(t,this.model,this.ctx,null,this,e);return null!=n&&this.append(t,n),t},It("+for",e)}(),function(){var r,n,t=this&&this.__extends||(r=function(t,n){return(r=Object.setPrototypeOf||{__proto__:[]}instanceof Array&&function(t,n){t.__proto__=n}||function(t,n){for(var e in n)Object.prototype.hasOwnProperty.call(n,e)&&(t[e]=n[e])})(t,n)},function(t,n){if("function"!=typeof n&&null!==n)throw new TypeError("Class extends value "+String(n)+" is not a constructor or null");function e(){this.constructor=t}r(t,n),t.prototype=null===n?Object.create(n):(e.prototype=n.prototype,new e)}),f=Z.each;function e(){var t=null!==n&&n.apply(this,arguments)||this;return t.compoName="+each",t}t(e,n=b),e.prototype._beforeRender=function(){},e.prototype._getExpression=function(){return this.expression},e.prototype._bootstrap=function(){this._beforeRender()},e.prototype.getHandler=function(t,n){return f.getHandler(t,n)},e.prototype._getModel=function(t){return t.model},e.prototype.build=function(t,n,e){void 0===e&&(e=this.children);for(var r,i=pe.createDocumentFragment(),o=this.node.nodes,l=null!=(r=null==t?void 0:t.length)?r:0,s={},u=0;u<l;u++){var a=t[u],c=f.createEachNode(o,a,this.expression,u);Rt(c,a,s,i,this,e)}return null!=n&&this.append(i,n),i},It("+each",e)}(),U=it("switch"),j="switch-index",It("+switch",{meta:{serializeNodes:!0},serializeNodes:function(t){return We(t)},render:function(t,n,e,r,i){z(a(this.expression,t,n,r),this.nodes,t,n,r);var o=S,l=T;return null==o?null:(this.attr[j]=l,et(o,t,n,e,r,i))},renderEnd:function(t,n,e,r,i){var o=new W,l=this.attr[j],r=(O(this,o,r),o),o=this;return r.ctx=e,r.expr=o.expression,r.model=n,r.controller=i,r.index=l,r.nodes=o.nodes,r.refresh=mn(r.refresh,r),r.binder=$n(r.expr,n,e,i,r.refresh),r.Switch=new Array(o.nodes.length),null!=l&&(r.Switch[l]=t),jn(o.expression,n,e,i,r.binder),r}}),W.prototype={compoName:"+switch",ctx:null,model:null,controller:null,index:null,nodes:null,Switch:null,binder:null,refresh:function(t){var n,e=this,r=e.Switch,i=e.model,o=e.ctx,l=e.controller,t=(z(t,e.nodes,i,o,l),S),s=T;s!==e.index&&(null!=e.index&&A(r[e.index],!1),null!=(e.index=s)&&(null!=(n=r[s])?A(n,!0):(n=ze(t,i,o,null,l),r[s]=n.nodeType===Node.DOCUMENT_FRAGMENT_NODE?qt.call(n.childNodes):n,_(n,e.placeholder))))},dispose:function(){In(this.expr,this.model,this.controller,this.binder),this.controller=null,this.model=null,this.ctx=null;var t,n,e,r,i=this.Switch;for(t in i)if(null!=(n=i[t]))for(r=n.length,e=-1;++e<r;)null!=n[e].parentNode&&n[e].parentNode.removeChild(n[e])}},It("+with",{meta:{serializeNodes:!0},rootModel:null,render:function(t,n,e,r){var i=this.expression,o=this.nodes,i=cn(i,t,n,r);return this.rootModel=t,et(o,i,n,e,r)},onRenderStartClient:function(t,n){this.rootModel=t,this.model=cn(this.expression,t,n,this)},renderEnd:function(t,n,e,r,i){var n=this.rootModel||n,o=new q(this);return o.elements=t,o.model=n,o.parent=i,o.refresh=mn(o.refresh,o),o.binder=$n(o.expr,n,e,i,o.refresh),jn(o.expr,n,e,i,o.binder),O(this,o,r),o}}),q.prototype={compoName:"+with",elements:null,binder:null,model:null,parent:null,refresh:function(t){C(this),k(this,this.placeholder,t)},dispose:function(){In(this.expr,this.model,this.parent,this.binder),this.parent=null,this.model=null,this.ctx=null}},H=it("visible"),It("+visible",{meta:{serializeNodes:!0},render:function(t,n,e,r,i){return o=this.nodes,Rt(o,t,n,e,r,o=[]),o;var o},renderEnd:function(t,n,e,r,i){var o=new K(this);return o.elements=t,o.model=n,o.parent=i,o.refresh=mn(o.refresh,o),o.binder=$n(o.expr,n,e,i,o.refresh),jn(o.expr,n,e,i,o.binder),o.refresh(),o}}),K.prototype={compoName:"+visible",elements:null,binder:null,model:null,parent:null,refresh:function(){var t=a(this.expr,this.model,this.ctx,this);H.toggle(this.elements,t)},dispose:function(){In(this.expr,this.model,this.parent,this.binder),this.parent=null,this.model=null,this.ctx=null}},i=ln({constructor:function(t,n,e){this.exp=t,this.ctr=e,this.model=n,this.cb=null},on:null,bind:function(t){this.cb=t,this.on(this.exp,this.model,null,this.ctr,t)},dispose:function(){this.off(this.exp,this.model,this.ctr,this.cb),this.exp=this.model=this.ctr=this.cb=null}}),e=ln(i,{on:function(t,n,e,r,i){X("on",t,n,r,i)},off:function(t,n,e,r){X("off",t,n,e,r)}}),r=ln(i,{on:jn,off:In}),i=ln(i,{stream:null,on:function(t,n,e,r){t=Fe(t,n,null,e),n=t.shift();null==n||null==n.subscribe?_e("Subscribe method is undefined on RxObservable",e):(t.push(r),this.stream=n.subscribe.apply(n,t))},off:function(){null!=this.stream&&this.stream.dispose()}}),It("listen",ln({disposed:!(n={EventEmitterBinder:e,ExpressionBinder:r,RxBinder:i}),placeholder:null,compoName:"listen",show:null,hide:null,binder:null,meta:{serializeNodes:!0,attributes:{animatable:!1,on:!1,rx:!1}},renderEnd:function(t,n,e,r,i){O(this,this,r);r=Boolean(this.attr.animatable)?this.refreshAni:this.refreshSync,this.refresh=mn(r,this),this.elements=t,r=this.getBinder();this.binder=new r(this.expression,n,this),this.binder.bind(this.refresh)},getBinder:function(){return this.attr.on?n.EventEmitterBinder:this.attr.rx?n.RxBinder:n.ExpressionBinder},dispose:function(){this.binder.dispose(),this.disposed=!0,this.elements=null},refresh:function(){throw new Error("Should be defined by refreshSync/refreshAni")},refreshSync:function(){C(this),this.create()},create:function(){k(this,this.placeholder)},refreshAni:function(){var t=this,n={components:this.components,elements:this.elements},e=(this.components=this.elements=null,this.getAni("show")),r=this.getAni("hide");if("parallel"===this.attr.animatable)return e.start(this.create()),void r.start(n.elements,function(){N(n)});r.start(n.elements,function(){!0!==t.disposed&&(N(n),e.start(t.create()))})},getAni:function(t){var n=this[t];if(null!=n)return n;n=pn.child(this,"Animation#"+t);return null!=n?this[t]=n.start.bind(n):void 0}})),je("bind",{mode:"partial",wValue:null,value:null,element:null,nodeRenderStart:function(t,n,e,r,i,o,l,s){l="compo-attr"===l||"compo-prop"===l?i.parent:i,i=De(t,!1,s),t=a(i,n,e,l,s),e=i.async||i.observe?null!=(n=null==t?void 0:t.value)?n:"":t;this.element=pe.createTextNode(e),this.wValue=t},node:function(t,n,e,r,i){var o=this.element;return J(this.wValue,t,n,e,o,i,null,"node"),this.element=null,this.current=null,o},attrRenderStart:function(t,n,e,r,i,o,l,s){l="compo-attr"===l||"compo-prop"===l?i.parent:i,i=De(t,!1,s),t=a(i,n,e,l,s),e=i.async||i.observe?null!=(n=null==t?void 0:t.value)?n:"":t;return this.value=e,this.wValue=t,this.value},attr:function(t,n,e,r,i,o,l){return J(this.wValue,t,n,e,r,i,o,l),this.value}}),at=o,ct=function(t,n){o[t]=n}}(),{render:ze,renderAsync:qe,parse:dn,parseHtml:Ge,stringify:We,build:Rt,buildSVG:Q,run:u,merge:Ke,optimize:a,registerOptimizer:lt,TreeWalker:Ye,Module:Qe,File:Qe.File,Di:Xe,registerHandler:It,registerFromTemplate:h,define:v,getHandler:H,getHandlers:p,registerStatement:X,getStatement:it,registerAttrHandler:Se,getAttrHandler:q,registerUtil:je,getUtil:K,$utils:Te,_:Te,defineDecorator:ot.define,Dom:an,plugin:function(t){},clearCache:o,Utils:{Expression:Le,ensureTmplFn:vn},obj:{get:nn,set:en,extend:rn,addObserver:Sn,removeObserver:Tn},str:{dedent:e},is:{Function:Xt,String:Zt,ArrayLike:Jt,Array:Jt,Object:Yt,Date:he,NODE:me,DOM:j},class:{create:ln,createError:L,Deferred:tn,EventEmitter:n},parser:{ObjectLexer:Tt,getStackTrace:Oe,defineContentTag:jt},log:{info:U,error:un,errorWithNode:Mt,warn:sn,warnWithNode:Ne},on:xe,off:i,delegateReload:function(){},setInterpolationQuotes:St,setCompoIndex:function(t){Y.id=t},cfg:Ve,config:Ve,toHtml:function(t){return ft.$(t).outerHtml()},factory:function(n){var t=qt.call(arguments,1),e=t.pop(),r="both";"client"===(r=0===t.length||"client"!==(t=t[0])&&"server"!==t?r:t)&&me||"server"===r&&j?It(n,{meta:{mode:r}}):e(Kt,pn.config.getDOMLibrary(),function(t){It(n,t)})},injectable:Xe.deco.injectableClass,deco:{slot:pn.deco.slot,slotPrivate:pn.deco.slotPrivate,pipe:pn.deco.pipe,event:pn.deco.event,hotkey:pn.deco.hotkey,attr:pn.deco.attr,refCompo:pn.deco.refCompo,refElement:pn.deco.refElement,refQuery:pn.deco.refQuery,inject:Xe.deco.injectableClass},templates:J,Validators:st,registerValidator:ut,BindingProviders:at,registerBinding:ct,Compo:Be,Component:pn,jmask:Lt,version:"0.73.3",$:hn,j:Lt});return G(),r.mask=ft});

// source ./UMD.js
(function (factory) {

    var _name = 'ruta',
        _global = typeof window === 'undefined' ? global : window,
        _module = {
            exports: {}
        };

    factory(_module, _module.exports, _global);

    if (typeof module === 'object' && module.exports) {
        module.exports = _module.exports;
    }

    if (typeof define === 'function' && define.amd) {
        define([], function () {
            return _module.exports;
        });
        return;
    }
    
    if (_name) {
        _global[_name] = _module.exports;
    }

}(function (module, exports, global) {

    var _src_api_utils = {};
var _src_emit_Hash = {};
var _src_emit_History = {};
var _src_emit_ILocationSource = {};
var _src_emit_Lifycycle = {};
var _src_emit_LocationEmitter = {};
var _src_emit_Memory = {};
var _src_emit_Stack = {};
var _src_globals = {};
var _src_mask_attr_anchor_dynamic = {};
var _src_options = {};
var _src_route_Route = {};
var _src_route_RouteCollection = {};
var _src_route_match = {};
var _src_route_route_utils = {};
var _src_ruta = {};
var _src_utils_log = {};
var _src_utils_navigation = {};
var _src_utils_obj = {};
var _src_utils_parts = {};
var _src_utils_path = {};
var _src_utils_query = {};
var _src_utils_rgx = {};

// source ./ModuleSimplified.js
var _src_utils_log;
(function () {
    // ensure AMD is not active for the model, so that any UMD exports as commonjs
    var define = null;
	var exports = {};
	var module = { exports: exports };
	"use strict";
var __spreadArrays = (this && this.__spreadArrays) || function () {
    for (var s = 0, i = 0, il = arguments.length; i < il; i++) s += arguments[i].length;
    for (var r = Array(s), k = 0, i = 0; i < il; i++)
        for (var a = arguments[i], j = 0, jl = a.length; j < jl; j++, k++)
            r[k] = a[j];
    return r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.log_error = void 0;
function log_error() {
    var args = [];
    for (var _i = 0; _i < arguments.length; _i++) {
        args[_i] = arguments[_i];
    }
    console.error.apply(console, __spreadArrays(['Ruta'], args));
}
exports.log_error = log_error;
;
//# sourceMappingURL=export.js.map
//# sourceMappingURL=log.ts.map;

	function isObject(x) {
		return x != null && typeof x === 'object' && x.constructor === Object;
	}
	if (isObject(_src_utils_log) && isObject(module.exports)) {
		Object.assign(_src_utils_log, module.exports);
		return;
	}
	_src_utils_log = module.exports;
}());
// end:source ./ModuleSimplified.js


// source ./ModuleSimplified.js
var _src_utils_query;
(function () {
    // ensure AMD is not active for the model, so that any UMD exports as commonjs
    var define = null;
	var exports = {};
	var module = { exports: exports };
	"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.query_serialize = exports.query_deserialize = void 0;
var log_1 = _src_utils_log;
function query_deserialize(query, delimiter) {
    if (delimiter === void 0) { delimiter = '&'; }
    var obj = {};
    var parts = query.split(delimiter);
    for (var i = 0, imax = parts.length; i < imax; i++) {
        var x = parts[i].split('=');
        var key = x[0];
        var val = x[1] == null ? '' : decode(x[1]);
        if (key[key.length - 1] === ']' && key[key.length - 2] === '[') {
            key = key.substring(0, key.length - 2);
            var current = obj_getProperty(obj, key);
            if (Array.isArray(current)) {
                current.push(val);
            }
            else {
                obj_setProperty(obj, key, [val]);
            }
            continue;
        }
        obj_setProperty(obj, key, val);
    }
    return obj;
}
exports.query_deserialize = query_deserialize;
;
function query_serialize(params, delimiter) {
    if (delimiter == null)
        delimiter = '&';
    var query = '', key, val;
    for (key in params) {
        val = params[key];
        if (val == null)
            continue;
        // serialize as flag
        if (typeof val === 'boolean')
            val = null;
        query = query + (query ? delimiter : '') + key;
        if (val /* unstrict */)
            query += '=' + encode(val);
    }
    return query;
}
exports.query_serialize = query_serialize;
;
// = private
function obj_setProperty(obj, property, value) {
    var chain = property.split('.');
    var i = 0;
    var imax = chain.length;
    for (; i < imax - 1; i++) {
        var key = chain[i];
        if (obj[key] == null) {
            obj[key] = {};
        }
        obj = obj[key];
    }
    obj[chain[i]] = value;
}
function obj_getProperty(obj, property) {
    var chain = property.split('.');
    var i = 0;
    var imax = chain.length;
    for (; i < imax; i++) {
        var key = chain[i];
        if (obj[key] == null) {
            return null;
        }
        obj = obj[key];
    }
    return obj;
}
function decode(str) {
    try {
        return decodeURIComponent(str);
    }
    catch (error) {
        log_1.log_error('decode:URI malformed');
        return '';
    }
}
function encode(str) {
    try {
        return encodeURIComponent(str);
    }
    catch (error) {
        log_1.log_error('encode:URI malformed');
        return '';
    }
}
//# sourceMappingURL=export.js.map
//# sourceMappingURL=query.ts.map;

	function isObject(x) {
		return x != null && typeof x === 'object' && x.constructor === Object;
	}
	if (isObject(_src_utils_query) && isObject(module.exports)) {
		Object.assign(_src_utils_query, module.exports);
		return;
	}
	_src_utils_query = module.exports;
}());
// end:source ./ModuleSimplified.js


// source ./ModuleSimplified.js
var _src_utils_parts;
(function () {
    // ensure AMD is not active for the model, so that any UMD exports as commonjs
    var define = null;
	var exports = {};
	var module = { exports: exports };
	"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parts_deserialize = exports.parts_serialize = void 0;
var query_1 = _src_utils_query;
var path_1 = _src_utils_path;
/**
 *    '/foo/bar?a=b' =>
 *    { path: ['foo', 'bar'], query: { a: 'b' } }
 */
function parts_serialize(parts) {
    var path = path_1.path_join(parts.path);
    if (parts.query == null)
        return path;
    return path
        + '?'
        + query_1.query_serialize(parts.query, '&');
}
exports.parts_serialize = parts_serialize;
;
function parts_deserialize(url) {
    var query = url.indexOf('?'), path = query === -1
        ? url
        : url.substring(0, query);
    return {
        path: path_1.path_split(path),
        query: query === -1
            ? null
            : query_1.query_deserialize(url.substring(query + 1), '&')
    };
}
exports.parts_deserialize = parts_deserialize;
;
//# sourceMappingURL=export.js.map
//# sourceMappingURL=parts.ts.map;

	function isObject(x) {
		return x != null && typeof x === 'object' && x.constructor === Object;
	}
	if (isObject(_src_utils_parts) && isObject(module.exports)) {
		Object.assign(_src_utils_parts, module.exports);
		return;
	}
	_src_utils_parts = module.exports;
}());
// end:source ./ModuleSimplified.js


// source ./ModuleSimplified.js
var _src_utils_path;
(function () {
    // ensure AMD is not active for the model, so that any UMD exports as commonjs
    var define = null;
	var exports = {};
	var module = { exports: exports };
	"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.path_setQuery = exports.path_getQuery = exports.path_fromCLI = exports.path_join = exports.path_split = exports.path_normalize = void 0;
var query_1 = _src_utils_query;
var parts_1 = _src_utils_parts;
function path_normalize(str) {
    var length = str.length;
    var i = 0;
    for (; i < length; i++) {
        if (str[i] === '/') {
            continue;
        }
        break;
    }
    var j = length - 1;
    for (; j > i; j--) {
        if (str[j] === '/') {
            continue;
        }
        break;
    }
    return str.substring(i, j + 1);
}
exports.path_normalize = path_normalize;
;
function path_split(path) {
    path = path_normalize(path);
    return path === ''
        ? []
        : path.split('/');
}
exports.path_split = path_split;
;
function path_join(pathParts) {
    return '/' + pathParts.join('/');
}
exports.path_join = path_join;
;
function path_fromCLI(commands) {
    if (typeof commands === 'string') {
        commands = cli_split(commands);
    }
    var parts = cli_parseArguments(commands);
    return parts_1.parts_serialize(parts);
}
exports.path_fromCLI = path_fromCLI;
;
function path_getQuery(path) {
    var i = path.indexOf('?');
    if (i === -1) {
        return {};
    }
    var query = path.substring(i + 1);
    return query_1.query_deserialize(query, '&');
}
exports.path_getQuery = path_getQuery;
;
function path_setQuery(path, mix) {
    var query = typeof mix !== 'string'
        ? query_1.query_serialize(mix, '&')
        : mix;
    var i = path.indexOf('?');
    if (i !== -1) {
        path = path.substring(0, i);
    }
    return path + '?' + query;
}
exports.path_setQuery = path_setQuery;
;
// == private
function cli_split(string) {
    var args = string.trim().split(/\s+/);
    var imax = args.length, i = -1, c, arg;
    while (++i < imax) {
        arg = args[i];
        if (arg.length === 0)
            continue;
        c = arg[0];
        if (c !== '"' && c !== "'")
            continue;
        var start = i;
        for (; i < imax; i++) {
            arg = args[i];
            if (arg[arg.length - 1] === c) {
                var str = args
                    .splice(start, i - start + 1)
                    .join(' ')
                    .slice(1, -1);
                args.splice(start, 0, str);
                imax = args.length;
                break;
            }
        }
    }
    return args;
}
function cli_parseArguments(argv) {
    var imax = argv.length, i = 0, params = {}, args = [], key, val, x;
    for (; i < imax; i++) {
        x = argv[i];
        if (x[0] === '-') {
            key = x.replace(/^[\-]+/, '');
            if (i < imax - 1 && argv[i + 1][0] !== '-') {
                val = argv[i + 1];
                i++;
            }
            else {
                val = true;
            }
            params[key] = val;
            continue;
        }
        args.push(x);
    }
    return {
        path: args,
        query: params
    };
}
//# sourceMappingURL=export.js.map
//# sourceMappingURL=path.ts.map;

	function isObject(x) {
		return x != null && typeof x === 'object' && x.constructor === Object;
	}
	if (isObject(_src_utils_path) && isObject(module.exports)) {
		Object.assign(_src_utils_path, module.exports);
		return;
	}
	_src_utils_path = module.exports;
}());
// end:source ./ModuleSimplified.js


// source ./ModuleSimplified.js
var _src_utils_rgx;
(function () {
    // ensure AMD is not active for the model, so that any UMD exports as commonjs
    var define = null;
	var exports = {};
	var module = { exports: exports };
	"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.rgx_parsePartWithRegExpAlias = exports.rgx_aliasMatcher = exports.rgx_fromString = void 0;
var log_1 = _src_utils_log;
function rgx_fromString(str, flags) {
    return new RegExp(str.replace(/[\-\[\]\/\{\}\(\)\*\+\?\.\\\^\$\|]/g, "\\$&"), flags);
}
exports.rgx_fromString = rgx_fromString;
;
/**
 *  Url part should be completely matched, so add ^...$ and create RegExp
 */
function rgx_aliasMatcher(str) {
    if (str[0] === '^')
        return new RegExp(str);
    var groups = str.split('|');
    for (var i = 0, imax = groups.length; i < imax; i++) {
        groups[i] = '^' + groups[i] + '$';
    }
    return new RegExp(groups.join('|'));
}
exports.rgx_aliasMatcher = rgx_aliasMatcher;
;
/**
 * :debugger(d|debug) => { alias: 'debugger', matcher: RegExp }
 */
function rgx_parsePartWithRegExpAlias(str) {
    var pStart = str.indexOf('('), pEnd = str.lastIndexOf(')');
    if (pStart === -1 || pEnd === -1) {
        log_1.log_error('Expected alias part with regexp', str);
        return null;
    }
    var rgx = str.substring(pStart + 1, pEnd);
    return {
        alias: str.substring(1, pStart),
        matcher: rgx_aliasMatcher(rgx)
    };
}
exports.rgx_parsePartWithRegExpAlias = rgx_parsePartWithRegExpAlias;
;
//# sourceMappingURL=export.js.map
//# sourceMappingURL=rgx.ts.map;

	function isObject(x) {
		return x != null && typeof x === 'object' && x.constructor === Object;
	}
	if (isObject(_src_utils_rgx) && isObject(module.exports)) {
		Object.assign(_src_utils_rgx, module.exports);
		return;
	}
	_src_utils_rgx = module.exports;
}());
// end:source ./ModuleSimplified.js


// source ./ModuleSimplified.js
var _src_route_route_utils;
(function () {
    // ensure AMD is not active for the model, so that any UMD exports as commonjs
    var define = null;
	var exports = {};
	var module = { exports: exports };
	"use strict";
var __extends = (this && this.__extends) || (function () {
    var extendStatics = function (d, b) {
        extendStatics = Object.setPrototypeOf ||
            ({ __proto__: [] } instanceof Array && function (d, b) { d.__proto__ = b; }) ||
            function (d, b) { for (var p in b) if (b.hasOwnProperty(p)) d[p] = b[p]; };
        return extendStatics(d, b);
    };
    return function (d, b) {
        extendStatics(d, b);
        function __() { this.constructor = d; }
        d.prototype = b === null ? Object.create(b) : (__.prototype = b.prototype, new __());
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.route_parsePath = exports.route_parseDefinition = void 0;
var log_1 = _src_utils_log;
var path_1 = _src_utils_path;
var query_1 = _src_utils_query;
var rgx_1 = _src_utils_rgx;
function route_parseDefinition(route, definition) {
    var c = definition.charCodeAt(0);
    switch (c) {
        case 33:
            // !
            route.strict = true;
            definition = definition.substring(1);
            break;
        case 94:
            // ^
            route.strict = false;
            definition = definition.substring(1);
            break;
        case 40:
            // (
            var start = 1, end = definition.length - 1;
            if (definition.charCodeAt(definition.length - 1) !== 41) {
                // )
                log_1.log_error('parser - expect group closing');
                end++;
            }
            route.match = new RegExp(definition.substring(start, end));
            return;
    }
    var parts = definition.split('/');
    var search;
    var c0;
    var c1;
    var imax = parts.length;
    var last = parts[imax - 1];
    var searchIndex = last.indexOf('?');
    if (searchIndex > (imax === 1 ? -1 : 0)) {
        // `?` cannt be at `0` position, when has url definition contains `path`
        if (searchIndex === 0 || last[searchIndex - 1] !== '(') {
            search = last.substring(searchIndex + 1);
            parts[imax - 1] = last.substring(0, searchIndex);
        }
    }
    var gettingMatcher = true;
    var rgx;
    var array = route.path = [];
    var i = 0;
    for (; i < imax; i++) {
        var x = parts[i];
        if (x === '') {
            continue;
        }
        c0 = x.charCodeAt(0);
        c1 = x.charCodeAt(1);
        var index = 0;
        var isOptional = c0 === 63; /* ? */
        if (isOptional) {
            index++;
            c0 = x.charCodeAt(index);
        }
        var isRgx = c0 === 40; /* ( */
        if (isRgx) {
            var end = x.lastIndexOf(')');
            var pattern = x.substring(index + 1, end);
            var isLookAhead = false;
            if (pattern[0] === '?' && pattern[1] === '=') {
                isLookAhead = true;
                pattern = pattern.substring(2);
            }
            array.push({
                matcher: new RegExp("^(" + pattern + ")$"),
                optional: isOptional,
                isLookAhead: isLookAhead,
            });
            continue;
        }
        var isAlias = c0 === 58; /* : */
        if (isAlias) {
            index++;
        }
        if (index !== 0)
            x = x.substring(index);
        // if DEBUG
        if (!isOptional && !gettingMatcher)
            log_1.log_error('Strict part found after optional', definition);
        // endif
        if (x === '*') {
            array.push({
                matcher: new AnyMatcher()
            });
            continue;
        }
        if (isOptional)
            gettingMatcher = false;
        var bracketIndex = x.indexOf('(');
        if (isAlias && bracketIndex !== -1) {
            var end = x.length - 1;
            if (x[end] !== ')')
                end += 1;
            rgx = new RegExp(rgx_1.rgx_aliasMatcher(x.substring(bracketIndex + 1, end)));
            x = x.substring(0, bracketIndex);
        }
        if (!isOptional && !isAlias) {
            array.push(x);
            continue;
        }
        if (isAlias) {
            array.push({
                alias: x,
                matcher: rgx,
                optional: isOptional
            });
            continue;
        }
        if (isOptional) {
            array.push({
                matcher: new StrMatcher(x),
                optional: isOptional
            });
        }
    }
    if (search) {
        var query = route.query = {};
        parts = search.split('&');
        i = -1;
        imax = parts.length;
        var key = void 0, value = void 0, str = void 0, eqIndex = void 0;
        while (++i < imax) {
            str = parts[i];
            eqIndex = str.indexOf('=');
            if (eqIndex === -1) {
                query[str] = ''; // <empty string>
                continue;
            }
            key = str.substring(0, eqIndex);
            value = str.substring(eqIndex + 1);
            if (value.charCodeAt(0) === 40) {
                // (
                value = new RegExp(rgx_1.rgx_aliasMatcher(value));
            }
            query[key] = value;
        }
        if (route.path.length === 0) {
            route.strict = false;
        }
    }
}
exports.route_parseDefinition = route_parseDefinition;
;
/**
 * path should be already matched by the route
 */
function route_parsePath(route, path) {
    var queryIndex = path.indexOf('?');
    var query = queryIndex === -1
        ? null
        : path.substring(queryIndex + 1);
    var current = {
        path: path,
        params: query == null
            ? {}
            : query_1.query_deserialize(query, '&')
    };
    if (route.query) {
        // ensura aliased queries, like ?:debugger(d|debug)
        for (var key in route.query) {
            if (key[0] === '?')
                key = key.substring(1);
            if (key[0] === ':') {
                var alias = rgx_1.rgx_parsePartWithRegExpAlias(key), name = alias.alias;
                current.params[name] = getAliasedValue(current.params, alias.matcher);
            }
        }
    }
    if (queryIndex !== -1) {
        path = path.substring(0, queryIndex);
    }
    if (route.path != null) {
        var pathArr = path_1.path_split(path), routePath = route.path, routeLength = routePath.length, imax = pathArr.length, i = 0;
        for (; i < imax; i++) {
            var part = pathArr[i];
            var x = i < routeLength ? routePath[i] : null;
            if (x) {
                if (typeof x === 'string') {
                    continue;
                }
                if (x.alias) {
                    current.params[x.alias] = part;
                    continue;
                }
            }
        }
    }
    return current;
}
exports.route_parsePath = route_parsePath;
;
// = private
function getAliasedValue(obj, matcher) {
    for (var key in obj) {
        if (matcher.test(key))
            return obj[key];
    }
}
var Matcher = /** @class */ (function () {
    function Matcher(str) {
        this.str = str;
    }
    return Matcher;
}());
var StrMatcher = /** @class */ (function (_super) {
    __extends(StrMatcher, _super);
    function StrMatcher() {
        return _super !== null && _super.apply(this, arguments) || this;
    }
    StrMatcher.prototype.test = function (x) {
        return x === this.str;
    };
    return StrMatcher;
}(Matcher));
;
var AnyMatcher = /** @class */ (function (_super) {
    __extends(AnyMatcher, _super);
    function AnyMatcher() {
        return _super !== null && _super.apply(this, arguments) || this;
    }
    AnyMatcher.prototype.test = function (x) {
        return true;
    };
    return AnyMatcher;
}(Matcher));
;
//# sourceMappingURL=export.js.map
//# sourceMappingURL=route_utils.ts.map;

	function isObject(x) {
		return x != null && typeof x === 'object' && x.constructor === Object;
	}
	if (isObject(_src_route_route_utils) && isObject(module.exports)) {
		Object.assign(_src_route_route_utils, module.exports);
		return;
	}
	_src_route_route_utils = module.exports;
}());
// end:source ./ModuleSimplified.js


// source ./ModuleSimplified.js
var _src_options;
(function () {
    // ensure AMD is not active for the model, so that any UMD exports as commonjs
    var define = null;
	var exports = {};
	var module = { exports: exports };
	"use strict";
/**
 * define if routes like '/path' are strict by default,
 * or set explicit '!/path' - strict, '^/path' - not strict
 *
 * Strict means - like in regex start-end /^$/
 **/
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = {
    isStrict: true
};
//# sourceMappingURL=export.js.map
//# sourceMappingURL=options.ts.map;

	function isObject(x) {
		return x != null && typeof x === 'object' && x.constructor === Object;
	}
	if (isObject(_src_options) && isObject(module.exports)) {
		Object.assign(_src_options, module.exports);
		return;
	}
	_src_options = module.exports;
}());
// end:source ./ModuleSimplified.js


// source ./ModuleSimplified.js
var _src_route_Route;
(function () {
    // ensure AMD is not active for the model, so that any UMD exports as commonjs
    var define = null;
	var exports = {};
	var module = { exports: exports };
	"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Route = void 0;
var route_utils_1 = _src_route_route_utils;
var options_1 = _src_options;
var Route = /** @class */ (function () {
    function Route(definition, value) {
        if (value === void 0) { value = null; }
        this.definition = definition;
        this.value = value;
        this.strict = options_1.default.isStrict;
        if (definition == null) {
            return;
        }
        var def = definition;
        if (def.charCodeAt(0) === 36 /*$ method prefix, e.g.: $get path*/) {
            var i = def.indexOf(' ');
            this.method = def.substring(1, i).toUpperCase();
            def = def.substring(i + 1);
        }
        route_utils_1.route_parseDefinition(this, def);
    }
    return Route;
}());
exports.Route = Route;
;
//# sourceMappingURL=export.js.map
//# sourceMappingURL=Route.ts.map;

	function isObject(x) {
		return x != null && typeof x === 'object' && x.constructor === Object;
	}
	if (isObject(_src_route_Route) && isObject(module.exports)) {
		Object.assign(_src_route_Route, module.exports);
		return;
	}
	_src_route_Route = module.exports;
}());
// end:source ./ModuleSimplified.js


// source ./ModuleSimplified.js
var _src_route_match;
(function () {
    // ensure AMD is not active for the model, so that any UMD exports as commonjs
    var define = null;
	var exports = {};
	var module = { exports: exports };
	"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.route_isMatch = exports.route_matchAll = exports.route_match = void 0;
var parts_1 = _src_utils_parts;
var rgx_1 = _src_utils_rgx;
var route_utils_1 = _src_route_route_utils;
function route_match(url, routes, method) {
    if (method === void 0) { method = null; }
    var parts = parts_1.parts_deserialize(url);
    var imax = routes.length;
    var i = -1;
    while (++i < imax) {
        var route = routes[i];
        if (route_isMatch(parts, route, method)) {
            route.current = route_utils_1.route_parsePath(route, url);
            return route;
        }
    }
    return null;
}
exports.route_match = route_match;
;
function route_matchAll(url, routes, method) {
    if (method === void 0) { method = null; }
    var parts = parts_1.parts_deserialize(url), imax = routes.length, i = -1, out = [];
    while (++i < imax) {
        var route = routes[i];
        if (route_isMatch(parts, route, method)) {
            route.current = route_utils_1.route_parsePath(route, url);
            out.push(route);
        }
    }
    return out;
}
exports.route_matchAll = route_matchAll;
;
function route_isMatch(parts, route, currentMethod) {
    if (currentMethod === void 0) { currentMethod = null; }
    if (currentMethod != null &&
        route.method != null &&
        route.method !== currentMethod) {
        return false;
    }
    if (route.match) {
        return route.match.test(typeof parts === 'string'
            ? parts
            : parts_1.parts_serialize(parts));
    }
    if (typeof parts === 'string') {
        parts = parts_1.parts_deserialize(parts);
    }
    // route defines some query, match these with the current path{parts}
    if (route.query) {
        var query = parts.query;
        if (query == null) {
            return false;
        }
        for (var key in route.query) {
            var value = route.query[key];
            var c = key[0];
            if (c === ':') {
                // '?:isGlob(g|glob) will match if any is present
                var alias = rgx_1.rgx_parsePartWithRegExpAlias(key);
                if (alias == null || hasKey(query, alias.matcher) === false) {
                    return false;
                }
                continue;
            }
            if (c === '?') {
                continue;
            }
            if (typeof value === 'string') {
                if (query[key] == null) {
                    return false;
                }
                if (value && query[key] !== value) {
                    return false;
                }
                continue;
            }
            if (value.test && !value.test(query[key])) {
                return false;
            }
        }
    }
    var routePath = route.path;
    var routeLength = routePath.length;
    if (routeLength === 0) {
        if (route.strict) {
            return parts.path.length === 0;
        }
        return true;
    }
    var arr = parts.path;
    var i = 0;
    var imax = arr.length;
    for (; i < imax; i++) {
        var x = routePath[i];
        if (i >= routeLength) {
            return route.strict !== true;
        }
        if (typeof x === 'string') {
            if (arr[i] === x) {
                continue;
            }
            return false;
        }
        if (x.matcher) {
            if (x.matcher.test(arr[i]) === false)
                return false;
            continue;
        }
        if (x.optional) {
            return true;
        }
        if (x.alias) {
            continue;
        }
        return false;
    }
    if (i < routeLength) {
        var x = routePath[i];
        return typeof x !== 'string' && x.optional === true;
    }
    return true;
}
exports.route_isMatch = route_isMatch;
;
function hasKey(obj, rgx) {
    for (var key in obj) {
        if (rgx.test(key))
            return true;
    }
    return false;
}
//# sourceMappingURL=export.js.map
//# sourceMappingURL=match.ts.map;

	function isObject(x) {
		return x != null && typeof x === 'object' && x.constructor === Object;
	}
	if (isObject(_src_route_match) && isObject(module.exports)) {
		Object.assign(_src_route_match, module.exports);
		return;
	}
	_src_route_match = module.exports;
}());
// end:source ./ModuleSimplified.js


// source ./ModuleSimplified.js
var _src_route_RouteCollection;
(function () {
    // ensure AMD is not active for the model, so that any UMD exports as commonjs
    var define = null;
	var exports = {};
	var module = { exports: exports };
	"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RouteCollection = void 0;
var Route_1 = _src_route_Route;
var match_1 = _src_route_match;
var route_utils_1 = _src_route_route_utils;
var RouteCollection = /** @class */ (function () {
    function RouteCollection() {
        //type: 'url' | 'hash' = 'url'
        this.routes = [];
        // private normalizePath (path: string) {
        //     if (this.type === 'hash' && path.indexOf('#') !== -1) {
        //         return path.substring(path.indexOf('#') + 1);
        //     }
        //     return path;
        // }
    }
    /** alias for `push` */
    RouteCollection.prototype.add = function (def, value) {
        this.push(def, value);
        return this;
    };
    RouteCollection.prototype.push = function (def, value) {
        this.routes.push(new Route_1.Route(def, value));
        return this;
    };
    RouteCollection.prototype.unshift = function (def, value) {
        var route = new Route_1.Route(def, value);
        this.routes.unshift(route);
        return this;
    };
    RouteCollection.prototype.remove = function (def, value) {
        var imax = this.routes.length;
        var i = -1;
        while (++i < imax) {
            var route = this.routes[i];
            if (def == null || route.definition !== def) {
                continue;
            }
            if (value == null || route.value !== value) {
                continue;
            }
            this.routes.splice(i, 1);
            i--;
            imax--;
        }
    };
    RouteCollection.prototype.get = function (path, method) {
        //@TODO Sometimes user can request route by full url when using hash router, should we do smth.here
        //-path = this.normalizePath(path);
        return match_1.route_match(path, this.routes, method);
    };
    RouteCollection.prototype.getAll = function (path, method) {
        //-path = this.normalizePath(path)
        return match_1.route_matchAll(path, this.routes, method);
    };
    RouteCollection.prototype.clear = function () {
        this.routes.length = 0;
        return this;
    };
    RouteCollection.parse = function (definition, path) {
        var route = new Route_1.Route();
        route_utils_1.route_parseDefinition(route, definition);
        return route_utils_1.route_parsePath(route, path);
    };
    return RouteCollection;
}());
exports.RouteCollection = RouteCollection;
;
//# sourceMappingURL=export.js.map
//# sourceMappingURL=RouteCollection.ts.map;

	function isObject(x) {
		return x != null && typeof x === 'object' && x.constructor === Object;
	}
	if (isObject(_src_route_RouteCollection) && isObject(module.exports)) {
		Object.assign(_src_route_RouteCollection, module.exports);
		return;
	}
	_src_route_RouteCollection = module.exports;
}());
// end:source ./ModuleSimplified.js


// source ./ModuleSimplified.js
var _src_emit_Hash;
(function () {
    // ensure AMD is not active for the model, so that any UMD exports as commonjs
    var define = null;
	var exports = {};
	var module = { exports: exports };
	"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var HashEmitter = /** @class */ (function () {
    function HashEmitter(listener) {
        this.listener = listener;
        this.opts = null;
        window.onhashchange = this.onhashchange.bind(this);
    }
    HashEmitter.supports = function () {
        if (typeof window === 'undefined' || 'onhashchange' in window === false)
            return false;
        return true;
    };
    HashEmitter.normalizeHash = function (hash) {
        return hash.replace(/^[!#/]+/, '/');
    };
    HashEmitter.prototype.onhashchange = function () {
        this.changed();
    };
    HashEmitter.prototype.navigate = function (hash, opts) {
        this.opts = opts;
        if (hash == null) {
            this.changed();
            return;
        }
        location.hash = hash;
    };
    HashEmitter.prototype.changed = function (opts_) {
        var opts = opts_ || this.opts;
        this.opts = null;
        this.listener.onChanged(this.current(), opts);
    };
    HashEmitter.prototype.current = function () {
        return HashEmitter.normalizeHash(location.hash);
    };
    HashEmitter.prototype.back = function () {
        window.history.back();
    };
    HashEmitter.prototype.forward = function () {
        window.history.forward();
    };
    return HashEmitter;
}());
exports.default = HashEmitter;
//# sourceMappingURL=export.js.map
//# sourceMappingURL=Hash.ts.map;

	function isObject(x) {
		return x != null && typeof x === 'object' && x.constructor === Object;
	}
	if (isObject(_src_emit_Hash) && isObject(module.exports)) {
		Object.assign(_src_emit_Hash, module.exports);
		return;
	}
	_src_emit_Hash = module.exports;
}());
// end:source ./ModuleSimplified.js


// source ./ModuleSimplified.js
var _src_utils_obj;
(function () {
    // ensure AMD is not active for the model, so that any UMD exports as commonjs
    var define = null;
	var exports = {};
	var module = { exports: exports };
	"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.obj_create = exports.obj_default = exports.obj_extend = void 0;
function obj_extend(a, b) {
    if (b == null)
        return a || {};
    if (a == null)
        return obj_create(b);
    for (var key in b) {
        a[key] = b[key];
    }
    return a;
}
exports.obj_extend = obj_extend;
;
function obj_default(a, b) {
    if (b == null)
        return a || {};
    if (a == null)
        return obj_create(b);
    for (var key in b) {
        if (a[key] == null) {
            a[key] = b[key];
        }
    }
    return a;
}
exports.obj_default = obj_default;
;
var obj_create = Object.create || function (x) {
    var Ctor = function () { };
    Ctor.prototype = x;
    return new Ctor;
};
exports.obj_create = obj_create;
//# sourceMappingURL=export.js.map
//# sourceMappingURL=obj.ts.map;

	function isObject(x) {
		return x != null && typeof x === 'object' && x.constructor === Object;
	}
	if (isObject(_src_utils_obj) && isObject(module.exports)) {
		Object.assign(_src_utils_obj, module.exports);
		return;
	}
	_src_utils_obj = module.exports;
}());
// end:source ./ModuleSimplified.js


// source ./ModuleSimplified.js
var _src_emit_ILocationSource;
(function () {
    // ensure AMD is not active for the model, so that any UMD exports as commonjs
    var define = null;
	var exports = {};
	var module = { exports: exports };
	"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LocationBackOptions = exports.LocationNavigateOptions = void 0;
var LocationNavigateOptions = /** @class */ (function () {
    function LocationNavigateOptions() {
        /**
         * History step. 1: Forward, 0: Replace Current, -1-(-n): Back
         * @default: 1
         * */
        this.step = 1;
        /**
         * Backcompat.
         * @deprecated Use `step:0`
         */
        this.replace = false;
        /** When true and query arguments are used, than navigation extends current query */
        this.extend = false;
        /** When false listeners are not notified */
        this.silent = false;
        /** Additional arguments which will be attached to the routes model params */
        this.params = null;
        /** If true, navigate will perform back action to the route when in history */
        this.preferHistory = false;
    }
    return LocationNavigateOptions;
}());
exports.LocationNavigateOptions = LocationNavigateOptions;
var LocationBackOptions = /** @class */ (function () {
    function LocationBackOptions() {
    }
    return LocationBackOptions;
}());
exports.LocationBackOptions = LocationBackOptions;
//# sourceMappingURL=export.js.map
//# sourceMappingURL=ILocationSource.ts.map;

	function isObject(x) {
		return x != null && typeof x === 'object' && x.constructor === Object;
	}
	if (isObject(_src_emit_ILocationSource) && isObject(module.exports)) {
		Object.assign(_src_emit_ILocationSource, module.exports);
		return;
	}
	_src_emit_ILocationSource = module.exports;
}());
// end:source ./ModuleSimplified.js


// source ./ModuleSimplified.js
var _src_utils_navigation;
(function () {
    // ensure AMD is not active for the model, so that any UMD exports as commonjs
    var define = null;
	var exports = {};
	var module = { exports: exports };
	"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.setProperty = exports.getStep = void 0;
function getStep(opts) {
    if (opts == null)
        return 1;
    if (opts.replace === true)
        return 0;
    if (opts.step != null)
        return opts.step;
    return 1;
}
exports.getStep = getStep;
;
function setProperty(opts, key, val) {
    var x = opts || {};
    x[key] = val;
    return x;
}
exports.setProperty = setProperty;
//# sourceMappingURL=export.js.map
//# sourceMappingURL=navigation.ts.map;

	function isObject(x) {
		return x != null && typeof x === 'object' && x.constructor === Object;
	}
	if (isObject(_src_utils_navigation) && isObject(module.exports)) {
		Object.assign(_src_utils_navigation, module.exports);
		return;
	}
	_src_utils_navigation = module.exports;
}());
// end:source ./ModuleSimplified.js


// source ./ModuleSimplified.js
var _src_emit_Stack;
(function () {
    // ensure AMD is not active for the model, so that any UMD exports as commonjs
    var define = null;
	var exports = {};
	var module = { exports: exports };
	"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Stack = void 0;
var Stack;
(function (Stack) {
    var time = Date.now();
    var uuid = 1;
    Stack.stack = [];
    Stack.forwardStates = [];
    function create(url) {
        return {
            id: time + "_" + ++uuid,
            url: url
        };
    }
    Stack.create = create;
    function push(current) {
        Stack.stack.push(current);
        Stack.forwardStates.length = 0;
    }
    Stack.push = push;
    function replace(current) {
        Stack.stack[Math.max(0, Stack.stack.length - 1)] = current;
    }
    Stack.replace = replace;
    function goBackById(id) {
        var i = Stack.stack.length;
        while (--i > -1) {
            if (Stack.stack[i].id !== id) {
                continue;
            }
            var count = Stack.stack.length - (i + 1);
            goBackByCount(count);
            return -count;
        }
        return 0;
    }
    Stack.goBackById = goBackById;
    function goBackByCount(count) {
        var arr = Stack.stack.splice(Stack.stack.length - count);
        Stack.forwardStates.unshift.apply(Stack.forwardStates, arr);
    }
    Stack.goBackByCount = goBackByCount;
    function goForwardById(id) {
        for (var i = 0; i < Stack.forwardStates.length; i++) {
            if (Stack.forwardStates[i].id !== id) {
                continue;
            }
            var count = i + 1;
            goForwardByCount(count);
            return count;
        }
        return 0;
    }
    Stack.goForwardById = goForwardById;
    function goForwardByCount(count) {
        var arr = Stack.forwardStates.splice(0, count);
        Stack.stack.push.apply(Stack.stack, arr);
    }
    Stack.goForwardByCount = goForwardByCount;
    // export function setForwards (states: State[]) {
    // 	forwardStates.unshift(...states);
    // }
    // export function goForward () {
    // 	backStates.push(forwardStates.shift());
    // }
    function hasBack() {
        return Stack.stack.length > 1;
    }
    Stack.hasBack = hasBack;
    function hasForwad() {
        return Stack.forwardStates.length > 0;
    }
    Stack.hasForwad = hasForwad;
    function getCurrent() {
        return Stack.stack.length === 0 ? null : Stack.stack[Stack.stack.length - 1];
    }
    Stack.getCurrent = getCurrent;
    function getBackStack() {
        return Stack.stack.length === 0 ? [] : Stack.stack.slice(0, Stack.stack.length - 1);
    }
    Stack.getBackStack = getBackStack;
    function findInBack(url) {
        for (var i = Stack.stack.length - 1; i > -1; i--) {
            if (Stack.stack[i].url === url) {
                return Stack.stack[i];
            }
        }
        return null;
    }
    Stack.findInBack = findInBack;
})(Stack = exports.Stack || (exports.Stack = {}));
;
//# sourceMappingURL=export.js.map
//# sourceMappingURL=Stack.ts.map;

	function isObject(x) {
		return x != null && typeof x === 'object' && x.constructor === Object;
	}
	if (isObject(_src_emit_Stack) && isObject(module.exports)) {
		Object.assign(_src_emit_Stack, module.exports);
		return;
	}
	_src_emit_Stack = module.exports;
}());
// end:source ./ModuleSimplified.js


// source ./ModuleSimplified.js
var _src_emit_History;
(function () {
    // ensure AMD is not active for the model, so that any UMD exports as commonjs
    var define = null;
	var exports = {};
	var module = { exports: exports };
	"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var obj_1 = _src_utils_obj;
var path_1 = _src_utils_path;
var ILocationSource_1 = _src_emit_ILocationSource;
var navigation_1 = _src_utils_navigation;
var Stack_1 = _src_emit_Stack;
var HistoryEmitter = /** @class */ (function () {
    function HistoryEmitter(listener) {
        this.listener = listener;
        this.initial = location.href;
        window.onpopstate = this.onpopstate.bind(this);
        Stack_1.Stack.push(Stack_1.Stack.create(this.current()));
    }
    HistoryEmitter.supports = function () {
        if (typeof window === 'undefined') {
            return false;
        }
        if (!(window.history && window.history.pushState)) {
            return false;
        }
        return true;
    };
    HistoryEmitter.prototype.navigate = function (mix, opts) {
        if (opts === void 0) { opts = new ILocationSource_1.LocationNavigateOptions; }
        if (mix == null) {
            this.changed(opts);
            return;
        }
        var isQueryObject = typeof mix === 'object';
        var url = null;
        if (opts.extend === true) {
            var query = isQueryObject ? mix : path_1.path_getQuery(mix);
            var current = path_1.path_getQuery(location.search);
            if (current != null && query != null) {
                for (var key in current) {
                    // strict compare
                    if (query[key] !== void 0 && query[key] === null) {
                        delete current[key];
                    }
                }
                query = obj_1.obj_extend(current, query);
                url = path_1.path_setQuery(location.pathname, query);
            }
        }
        if (url == null) {
            url = isQueryObject ? path_1.path_setQuery(location.pathname, mix) : mix;
        }
        var nextState = Stack_1.Stack.create(url);
        var step = navigation_1.getStep(opts);
        if (step === 0) {
            history.replaceState(nextState, null, url);
            Stack_1.Stack.replace(nextState);
        }
        else {
            history.pushState(nextState, null, url);
            Stack_1.Stack.push(nextState);
        }
        opts.step = 1;
        this.initial = null;
        this.changed(opts);
    };
    HistoryEmitter.prototype.current = function () {
        return location.pathname + location.search;
    };
    HistoryEmitter.prototype.back = function () {
        window.history.back();
    };
    HistoryEmitter.prototype.forward = function () {
        window.history.forward();
    };
    HistoryEmitter.prototype.onpopstate = function (e) {
        if (this.initial === location.href) {
            this.initial = null;
            return;
        }
        this.initial = null;
        var step = -1;
        var id = e.state && e.state.id;
        if (id != null) {
            step = Stack_1.Stack.goBackById(id);
            if (step === 0) {
                step = Stack_1.Stack.goForwardById(id);
            }
        }
        if (step === 0) {
            if (e.state) {
                Stack_1.Stack.replace(e.state);
            }
            step = -1;
            Stack_1.Stack.goBackByCount(1);
        }
        var opts = new ILocationSource_1.LocationNavigateOptions();
        opts.step = step;
        this.changed(opts);
    };
    HistoryEmitter.prototype.changed = function (opts) {
        this.listener.onChanged(this.current(), opts);
    };
    return HistoryEmitter;
}());
exports.default = HistoryEmitter;
//# sourceMappingURL=export.js.map
//# sourceMappingURL=History.ts.map;

	function isObject(x) {
		return x != null && typeof x === 'object' && x.constructor === Object;
	}
	if (isObject(_src_emit_History) && isObject(module.exports)) {
		Object.assign(_src_emit_History, module.exports);
		return;
	}
	_src_emit_History = module.exports;
}());
// end:source ./ModuleSimplified.js


// source ./ModuleSimplified.js
var _src_emit_Memory;
(function () {
    // ensure AMD is not active for the model, so that any UMD exports as commonjs
    var define = null;
	var exports = {};
	var module = { exports: exports };
	"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var navigation_1 = _src_utils_navigation;
var ILocationSource_1 = _src_emit_ILocationSource;
var MemoryEmitter = /** @class */ (function () {
    function MemoryEmitter(listener) {
        this.listener = listener;
        this.stack = ['/'];
        this.forwardStack = [];
    }
    MemoryEmitter.prototype.navigate = function (path, opts) {
        var _a;
        var step = navigation_1.getStep(opts);
        if (step < 1) {
            var arr = this.stack.splice(step - 1);
            (_a = this.forwardStack).unshift.apply(_a, arr);
        }
        else {
            this.forwardStack.length = 0;
        }
        this.stack.push(path);
        this.listener.onChanged(path, opts);
    };
    MemoryEmitter.prototype.current = function () {
        return this.stack[this.stack.length - 1];
    };
    MemoryEmitter.prototype.back = function () {
        this.forwardStack.unshift(this.stack.pop());
        var opts = new ILocationSource_1.LocationNavigateOptions();
        opts.step = -1;
        this.listener.onChanged(this.current(), opts);
    };
    MemoryEmitter.prototype.forward = function () {
        this.stack.push(this.forwardStack.shift());
        var opts = new ILocationSource_1.LocationNavigateOptions();
        opts.step = 1;
        this.listener.onChanged(this.current(), opts);
    };
    return MemoryEmitter;
}());
exports.default = MemoryEmitter;
//# sourceMappingURL=export.js.map
//# sourceMappingURL=Memory.ts.map;

	function isObject(x) {
		return x != null && typeof x === 'object' && x.constructor === Object;
	}
	if (isObject(_src_emit_Memory) && isObject(module.exports)) {
		Object.assign(_src_emit_Memory, module.exports);
		return;
	}
	_src_emit_Memory = module.exports;
}());
// end:source ./ModuleSimplified.js


// source ./ModuleSimplified.js
var _src_emit_Lifycycle;
(function () {
    // ensure AMD is not active for the model, so that any UMD exports as commonjs
    var define = null;
	var exports = {};
	var module = { exports: exports };
	"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Direction = exports.EventType = void 0;
var Route_1 = _src_route_Route;
var match_1 = _src_route_match;
var Lifecycle = /** @class */ (function () {
    function Lifecycle(location, definition, callback) {
        this.location = location;
        this.definition = definition;
        this.callback = callback;
        this.changed = this.changed.bind(this);
        this.location.on('^/', this.changed);
        this.route = new Route_1.Route(definition);
        var current = match_1.route_match(this.location.currentPath(), [this.route]);
        this.state = {
            type: EventType.Initial,
            direction: Direction.Forward,
            route: current
        };
        this.callback(this.state);
    }
    Lifecycle.prototype.changed = function (route, opts) {
        this.state.direction = opts.step < 0
            ? Direction.Back
            : Direction.Forward;
        var state = this.state;
        var current = match_1.route_match(this.location.currentPath(), [this.route]);
        if (current == null) {
            if (this.state.route == null) {
                return;
            }
            state.type = EventType.Leave;
            state.route = null;
            this.callback(state);
            return;
        }
        if (this.state.route == null) {
            state.type = EventType.Enter;
            state.route = current;
            this.callback(state);
            return;
        }
        state.type = EventType.Change;
        state.route = current;
        this.callback(state);
    };
    Lifecycle.prototype.dispose = function () {
        this.location.off('^/', this.changed);
    };
    return Lifecycle;
}());
exports.default = Lifecycle;
var EventType;
(function (EventType) {
    EventType["Initial"] = "initial";
    EventType["Enter"] = "enter";
    EventType["Leave"] = "leave";
    EventType["Change"] = "change";
})(EventType = exports.EventType || (exports.EventType = {}));
;
var Direction;
(function (Direction) {
    Direction["Forward"] = "forward";
    Direction["Back"] = "back";
})(Direction = exports.Direction || (exports.Direction = {}));
//# sourceMappingURL=export.js.map
//# sourceMappingURL=Lifycycle.ts.map;

	function isObject(x) {
		return x != null && typeof x === 'object' && x.constructor === Object;
	}
	if (isObject(_src_emit_Lifycycle) && isObject(module.exports)) {
		Object.assign(_src_emit_Lifycycle, module.exports);
		return;
	}
	_src_emit_Lifycycle = module.exports;
}());
// end:source ./ModuleSimplified.js


// source ./ModuleSimplified.js
var _src_emit_LocationEmitter;
(function () {
    // ensure AMD is not active for the model, so that any UMD exports as commonjs
    var define = null;
	var exports = {};
	var module = { exports: exports };
	"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LocationEmitter = void 0;
var RouteCollection_1 = _src_route_RouteCollection;
var Hash_1 = _src_emit_Hash;
var History_1 = _src_emit_History;
var Memory_1 = _src_emit_Memory;
var log_1 = _src_utils_log;
var obj_1 = _src_utils_obj;
var ILocationSource_1 = _src_emit_ILocationSource;
var Lifycycle_1 = _src_emit_Lifycycle;
var Stack_1 = _src_emit_Stack;
var LocationEmitter = /** @class */ (function () {
    function LocationEmitter(collection, type) {
        if (collection === void 0) { collection = new RouteCollection_1.RouteCollection(); }
        if (type === void 0) { type = null; }
        this.collection = collection;
        this.type = type;
        this.listeners = new RouteCollection_1.RouteCollection();
        this.lifecycles = [];
        if (type == null && History_1.default.supports()) {
            type = 'history';
        }
        if (type == null && Hash_1.default.supports()) {
            type = 'hash';
        }
        switch (type) {
            case 'hash':
                this.emitter = new Hash_1.default(this);
                break;
            case 'history':
                this.emitter = new History_1.default(this);
                break;
            case 'memory':
                this.emitter = new Memory_1.default(this);
                break;
        }
        if (this.emitter == null) {
            log_1.log_error('Router can not be initialized - (nor HistoryAPI / nor hashchange');
        }
    }
    /** Is also called by the emitter */
    LocationEmitter.prototype.onChanged = function (path, opts) {
        if (opts === void 0) { opts = null; }
        if ((opts === null || opts === void 0 ? void 0 : opts.silent) === true) {
            return;
        }
        var route = this.collection.get(path);
        if (route) {
            this.doAction(route, opts);
        }
        var routes = this.listeners.getAll(path), imax = routes.length, i = -1;
        while (++i < imax) {
            this.doAction(routes[i], opts);
        }
    };
    LocationEmitter.prototype.doAction = function (route, opts) {
        if (opts === void 0) { opts = null; }
        if (typeof route.value === 'function') {
            var current = route.current;
            var params = current === null || current === void 0 ? void 0 : current.params;
            if ((opts === null || opts === void 0 ? void 0 : opts.params) != null) {
                current.params = params = obj_1.obj_default(params, opts.params);
            }
            route.value(route, params);
        }
    };
    LocationEmitter.prototype.navigate = function (mix, opts) {
        if (opts === void 0) { opts = new ILocationSource_1.LocationNavigateOptions(); }
        this.emitter.navigate(mix, opts);
    };
    LocationEmitter.prototype.back = function (opts) {
        if (Stack_1.Stack.hasBack()) {
            this.emitter.back();
            return;
        }
        if (opts != null && opts.default != null) {
            var navOptions = opts.default.opts || new ILocationSource_1.LocationNavigateOptions();
            navOptions.step = 0;
            this.navigate(opts.default.url, navOptions);
            return;
        }
    };
    LocationEmitter.prototype.forward = function () {
        if (Stack_1.Stack.hasForwad()) {
            this.emitter.forward();
        }
    };
    LocationEmitter.prototype.getStack = function () {
        return Stack_1.Stack.stack;
    };
    LocationEmitter.prototype.getBackStack = function () {
        return Stack_1.Stack.getBackStack();
    };
    LocationEmitter.prototype.getForwardStack = function () {
        return Stack_1.Stack.forwardStates;
    };
    LocationEmitter.prototype.current = function () {
        return this.collection.get(this.currentPath());
    };
    LocationEmitter.prototype.currentPath = function () {
        return this.emitter.current();
    };
    LocationEmitter.prototype.on = function (def, cb) {
        this.listeners.push(def, cb);
    };
    LocationEmitter.prototype.off = function (def, cb) {
        this.listeners.remove(def, cb);
    };
    LocationEmitter.prototype.onLifecycle = function (def, cb) {
        this.lifecycles.push(new Lifycycle_1.default(this, def, cb));
    };
    LocationEmitter.prototype.offLifecycle = function (def, cb) {
        for (var i = 0; i < this.lifecycles.length; i++) {
            var x = this.lifecycles[i];
            if (x.definition === def && x.callback === cb) {
                x.dispose();
                this.lifecycles.splice(i, 1);
                i--;
            }
        }
    };
    return LocationEmitter;
}());
exports.LocationEmitter = LocationEmitter;
;
//# sourceMappingURL=export.js.map
//# sourceMappingURL=LocationEmitter.ts.map;

	function isObject(x) {
		return x != null && typeof x === 'object' && x.constructor === Object;
	}
	if (isObject(_src_emit_LocationEmitter) && isObject(module.exports)) {
		Object.assign(_src_emit_LocationEmitter, module.exports);
		return;
	}
	_src_emit_LocationEmitter = module.exports;
}());
// end:source ./ModuleSimplified.js


// source ./ModuleSimplified.js
var _src_api_utils;
(function () {
    // ensure AMD is not active for the model, so that any UMD exports as commonjs
    var define = null;
	var exports = {};
	var module = { exports: exports };
	"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var path_1 = _src_utils_path;
var query_1 = _src_utils_query;
exports.default = {
    /**
     * Format URI path from CLI command:
     * some action -foo bar === /some/action?foo=bar
     */
    pathFromCLI: path_1.path_fromCLI,
    query: {
        serialize: query_1.query_serialize,
        deserialize: query_1.query_deserialize,
        get: function (path_) {
            var path = path_ == null
                ? location.search
                : path_;
            return path_1.path_getQuery(path);
        }
    }
};
//# sourceMappingURL=export.js.map
//# sourceMappingURL=utils.ts.map;

	function isObject(x) {
		return x != null && typeof x === 'object' && x.constructor === Object;
	}
	if (isObject(_src_api_utils) && isObject(module.exports)) {
		Object.assign(_src_api_utils, module.exports);
		return;
	}
	_src_api_utils = module.exports;
}());
// end:source ./ModuleSimplified.js


// source ./ModuleSimplified.js
var _src_globals;
(function () {
    // ensure AMD is not active for the model, so that any UMD exports as commonjs
    var define = null;
	var exports = {};
	var module = { exports: exports };
	"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mask = void 0;
var mask_;
exports.mask = mask_;
if (typeof mask !== 'undefined') {
    exports.mask = mask_ = mask;
}
//# sourceMappingURL=export.js.map
//# sourceMappingURL=globals.ts.map;

	function isObject(x) {
		return x != null && typeof x === 'object' && x.constructor === Object;
	}
	if (isObject(_src_globals) && isObject(module.exports)) {
		Object.assign(_src_globals, module.exports);
		return;
	}
	_src_globals = module.exports;
}());
// end:source ./ModuleSimplified.js


// source ./ModuleSimplified.js
var _src_mask_attr_anchor_dynamic;
(function () {
    // ensure AMD is not active for the model, so that any UMD exports as commonjs
    var define = null;
	var exports = {};
	var module = { exports: exports };
	"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var globals_1 = _src_globals;
var ruta_1 = _src_ruta;
if (globals_1.mask) {
    globals_1.mask.registerAttrHandler('x-dynamic', function (node, value, model, ctx, tag) {
        tag.onclick = navigate;
    }, 'client');
}
function navigate(event) {
    event.preventDefault();
    event.stopPropagation();
    ruta_1.Ruta.navigate(this.getAttribute('href'));
}
//# sourceMappingURL=export.js.map
//# sourceMappingURL=anchor-dynamic.ts.map;

	function isObject(x) {
		return x != null && typeof x === 'object' && x.constructor === Object;
	}
	if (isObject(_src_mask_attr_anchor_dynamic) && isObject(module.exports)) {
		Object.assign(_src_mask_attr_anchor_dynamic, module.exports);
		return;
	}
	_src_mask_attr_anchor_dynamic = module.exports;
}());
// end:source ./ModuleSimplified.js


// source ./ModuleSimplified.js
var _src_ruta;
(function () {
    // ensure AMD is not active for the model, so that any UMD exports as commonjs
    var define = null;
	var exports = {};
	var module = { exports: exports };
	"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Ruta = exports.State = void 0;
var RouteCollection_1 = _src_route_RouteCollection;
var LocationEmitter_1 = _src_emit_LocationEmitter;
var utils_1 = _src_api_utils;
var options_1 = _src_options;
_src_mask_attr_anchor_dynamic;
var Route_1 = _src_route_Route;
var Stack_1 = _src_emit_Stack;
Object.defineProperty(exports, "State", { enumerable: true, get: function () { return Stack_1.IState; } });
var routes = new RouteCollection_1.RouteCollection();
var router;
function router_ensure() {
    if (router == null) {
        router = new LocationEmitter_1.LocationEmitter(routes);
    }
    return router;
}
exports.Ruta = {
    Collection: RouteCollection_1.RouteCollection,
    Route: Route_1.Route,
    setRouterType: function (type) {
        if (router == null) {
            router = new LocationEmitter_1.LocationEmitter(routes, type);
        }
        return this;
    },
    setStrictBehaviour: function (isStrict) {
        options_1.default.isStrict = isStrict;
        return this;
    },
    add: function (regpath, mix) {
        router_ensure();
        routes.add(regpath, mix);
        return this;
    },
    on: function (regpath, mix) {
        router_ensure().on(regpath, mix);
        return this;
    },
    off: function (regpath, mix) {
        router_ensure().off(regpath, mix);
        return this;
    },
    onLifecycle: function (def, cb) {
        router_ensure().onLifecycle(def, cb);
        return this;
    },
    offLifecycle: function (def, cb) {
        router_ensure().offLifecycle(def, cb);
        return this;
    },
    get: function (path) {
        return routes.get(path);
    },
    navigate: function (mix, opts) {
        router_ensure().navigate(mix, opts);
        return this;
    },
    back: function (opts) {
        return router_ensure().back(opts);
    },
    forward: function () {
        return router_ensure().forward();
    },
    current: function () {
        return router_ensure().current();
    },
    currentPath: function () {
        return router_ensure().currentPath();
    },
    getStack: function () {
        return router_ensure().getStack();
    },
    getBackStack: function () {
        return router_ensure().getBackStack();
    },
    getForwardStack: function () {
        return router_ensure().getForwardStack();
    },
    notifyCurrent: function () {
        router_ensure().navigate();
        return this;
    },
    parse: RouteCollection_1.RouteCollection.parse,
    /*
     * @deprecated - use `_` instead
     */
    $utils: utils_1.default,
    _: utils_1.default,
};
//# sourceMappingURL=export.js.map
//# sourceMappingURL=ruta.ts.map;

	function isObject(x) {
		return x != null && typeof x === 'object' && x.constructor === Object;
	}
	if (isObject(_src_ruta) && isObject(module.exports)) {
		Object.assign(_src_ruta, module.exports);
		return;
	}
	_src_ruta = module.exports;
}());
// end:source ./ModuleSimplified.js

"use strict";
var ruta_1 = _src_ruta;
module.exports = ruta_1.Ruta;
//# sourceMappingURL=export.js.map
//# sourceMappingURL=export.ts.map

}));

// end:source ./UMD.js

/*!
 * Form Component v%IMPORT(version)%
 * Part of the Atma.js Project
 * http://atmajs.com/
 *
 * MIT license
 * http://opensource.org/licenses/MIT
 *
 * (c) 2012, %IMPORT(year)% Atma.js and other contributors
 */
(function(root, factory){
    var _global = typeof global !== 'undefined' ? global : window,
        _mask = resolve('mask', 'maskjs'),
        _ruta = resolve('ruta', 'ruta'),
        _module = {
            exports: {}
        }

    function resolve(property, npm) {
        var lib = _global[property] || (_global.atma && _global.atma[property]);
        if (lib != null) {
            return lib;
        }
        if (typeof require === 'function') {
            return require(npm);
        }
        throw Error(property + ' was not loaded');
    }

    factory(
        _global,
        _mask,
        _mask.Compo.config.getDOMLibrary(),
        _ruta,
        _module,
        _module.exports,
    );
}(this, function(global, mask, $, ruta, module, exports){

    'use strict';

    var _src_class_ActivityTracker = {};
var _src_class_ViewChanger = {};
var _src_class_ViewData = {};
var _src_class_ViewMap = {};
var _src_compo_Controls_exports = {};
var _src_compo_View = {};
var _src_compo_ViewManager = {};
var _src_utils_path = {};

// source ./ModuleSimplified.js
var _src_utils_path;
(function () {
    // ensure AMD is not active for the model, so that any UMD exports as commonjs
    var define = null;
    var exports = {};
    var module = { exports: exports };
    "use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.path_getCurrent = void 0;
function path_getCurrent(ctx) {
    return mask.obj.get(ctx, 'req.url') || ruta.currentPath();
}
exports.path_getCurrent = path_getCurrent;
;
;

    function isObject(x) {
        return x != null && typeof x === 'object' && x.constructor === Object;
    }
    if (isObject(_src_utils_path) && isObject(module.exports)) {
        Object.assign(_src_utils_path, module.exports);
    } else {
        _src_utils_path = module.exports;
    }

    ;
}());

// end:source ./ModuleSimplified.js


// source ./ModuleSimplified.js
var _src_class_ViewData;
(function () {
    // ensure AMD is not active for the model, so that any UMD exports as commonjs
    var define = null;
    var exports = {};
    var module = { exports: exports };
    "use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ViewData = exports.ViewState = void 0;
exports.ViewState = {
    NONE: 0,
    LOADING: 1,
    LOADED: 2,
    RENDERING: 3,
    RENDERED: 4
};
var ViewData = /** @class */ (function () {
    function ViewData() {
        var args = [];
        for (var _i = 0; _i < arguments.length; _i++) {
            args[_i] = arguments[_i];
        }
        this.viewNode = null;
        this.nodes = null;
        this.compo = null;
        this.route = null;
        this.state = exports.ViewState.NONE;
        this.path = null;
        /*
         * View is shown when no route is matched, otherwise viewManager decides
         * whether to hide everything, or to show an error
         */
        this.default = null;
        /** When default view is shown, also rewrite the current location */
        this.navigateDefault = null;
        var imax = args.length, i = -1;
        while (++i < imax) {
            var x = args[i];
            if (x == null) {
                continue;
            }
            mask.obj.extend(this, x);
            if (x.view != null && this.path == null) {
                this.path = x.view;
            }
        }
    }
    ViewData.prototype.getNodes = function () {
        if (this.viewNode != null) {
            if (this.path != null && this.viewNode.nodes == null) {
                this.viewNode.nodes = mask.parse("import from '" + this.path + "'");
            }
            return this.viewNode;
        }
        if (this.nodes == null && this.path != null) {
            return (this.nodes = mask.parse("import from '" + this.path + "'"));
        }
        return this.nodes;
    };
    ViewData.prototype.toJSON = function () {
        return {
            route: this.route,
            state: this.state,
            path: this.path,
            viewNode: this.viewNode ? mask.stringify(this.viewNode) : null,
            nodes: this.nodes ? mask.stringify(this.nodes) : null,
        };
    };
    ViewData.prototype.createViewNode = function (nodes) {
        var $ = mask.j(nodes);
        if (this.hasView_($) === false) {
            var container = this.viewNode || mask.j('View');
            this.viewNode = mask.j(container).append(nodes);
            return;
        }
        this.viewNode = $[0];
    };
    ViewData.prototype.hasView_ = function ($nodes) {
        if ($nodes.length !== 1) {
            return false;
        }
        // Any Component supposed to be an IView
        var name = $nodes.tag();
        if (name[0] === name[0].toUpperCase()) {
            return true;
        }
        return false;
    };
    ViewData.createFromNode = function (viewNode) {
        return new ViewData({
            viewNode: viewNode,
            route: viewNode.attr.route,
            path: viewNode.attr.path,
            'default': viewNode.attr['default'],
            navigateDefault: viewNode.attr['navigateDefault'],
        });
    };
    ;
    ViewData.createFromObj = function (data) {
        return new ViewData({
            route: data.route,
            path: data.path || data.view,
            'default': data['default'],
            navigateDefault: data['navigateDefault'],
        });
    };
    ;
    return ViewData;
}());
exports.ViewData = ViewData;
;
;

    function isObject(x) {
        return x != null && typeof x === 'object' && x.constructor === Object;
    }
    if (isObject(_src_class_ViewData) && isObject(module.exports)) {
        Object.assign(_src_class_ViewData, module.exports);
    } else {
        _src_class_ViewData = module.exports;
    }

    ;
}());

// end:source ./ModuleSimplified.js


// source ./ModuleSimplified.js
var _src_class_ViewMap;
(function () {
    // ensure AMD is not active for the model, so that any UMD exports as commonjs
    var define = null;
    var exports = {};
    var module = { exports: exports };
    "use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ViewMap = void 0;
var ViewData_1 = _src_class_ViewData;
var ViewMap = /** @class */ (function () {
    function ViewMap() {
        this.views = [];
    }
    ViewMap.prototype.add = function (viewData) {
        this.views.push(viewData);
    };
    ViewMap.prototype.each = function (fn) {
        var imax = this.views.length, i = -1;
        while (++i < imax)
            fn(this.views[i]);
    };
    ViewMap.prototype.toJSON = function () {
        return this.views.map(function (x) { return x.toJSON(); });
    };
    ViewMap.ensure = function (viewManager, model, ctx) {
        var viewmap = viewManager.viewmap;
        if (viewmap != null) {
            return viewmap;
        }
        viewmap = new ViewMap;
        var scoped = viewManager.scope.viewmap;
        if (scoped == null && viewManager.xViewmap) {
            var fn = mask.Utils.Expression.eval;
            scoped = fn(viewManager.xViewmap, model, ctx, viewManager);
        }
        if (scoped == null && mask.is.NODE) {
            scoped = ViewMap.getFromRoutes(viewManager, ctx);
        }
        if (mask.is.Array(scoped)) {
            var arr = scoped;
            arr
                .map(ViewData_1.ViewData.createFromObj)
                .forEach(function (x) {
                viewmap.add(new ViewData_1.ViewData(viewmap[x.route], x));
            });
        }
        else if (mask.is.Object(scoped)) {
            var obj = scoped;
            for (var key in obj) {
                var entry = obj[key];
                if (entry.route == null) {
                    entry.route = key;
                }
                viewmap.add(ViewData_1.ViewData.createFromObj(entry));
            }
        }
        mask
            .jmask(viewManager.nodes)
            .filter('View')
            .map(ViewData_1.ViewData.createFromNode)
            .each(function (x) {
            viewmap.add(new ViewData_1.ViewData(viewmap[x.route], x));
        });
        return (viewManager.viewmap = viewmap);
    };
    ViewMap.getFromRoutes = function (vm, ctx) {
        if (ctx.page == null || ctx.config == null) {
            return null;
        }
        var current = ctx.page.data, pages = ctx.config.pages, key, page, arr = [];
        for (key in pages) {
            page = pages[key];
            if (page.template === current.template) {
                arr.push(page);
            }
        }
        return arr;
    };
    ViewMap.createRoutes = function (viewManager) {
        var viewmap = viewManager.viewmap, views = viewmap.views, imax = views.length, i = -1;
        while (++i < imax) {
            var view = views[i];
            viewManager.routes.add(view.route, view);
        }
    };
    ViewMap.getRouteByPathOrDefault = function (viewManager, path) {
        var routes = viewManager.routes;
        var route = routes.get(path);
        if (route) {
            return { route: route, isDefault: false };
        }
        var viewmap = viewManager.viewmap, views = viewmap.views, imax = views.length, i = -1;
        while (++i < imax) {
            var view = views[i];
            var d = view.default;
            if (!d) {
                continue;
            }
            var path_1 = view.route;
            if (typeof d === 'string' && d !== 'true' && d !== 'false' && d !== 'default') {
                path_1 = d;
            }
            var route_1 = routes.get(path_1);
            if (route_1.definition.indexOf('?') > -1) {
                ruta.navigate(route_1.definition, {
                    extend: true,
                    silent: true,
                    replace: true
                });
            }
            return { route: route_1, isDefault: true };
        }
        return { route: null, isDefault: false };
    };
    ViewMap.getRouteByPathOrCurrentOrDefault = function (viewManager, path, params) {
        var routes = viewManager.routes, route = routes.get(path), fromPath = route != null;
        if (route == null) {
            route = viewManager.route;
        }
        else {
            obj_default(route.current.params, params);
        }
        if (route == null) {
            var viewmap = viewManager.viewmap, views = viewmap.views, imax = views.length, i = -1;
            while (++i < imax) {
                var view = views[i];
                var d = view.default;
                if (!d) {
                    continue;
                }
                var path_2 = view.route;
                if (typeof d === 'string' && d !== 'true' && d !== 'false' && d !== 'default') {
                    path_2 = d;
                }
                route = routes.get(path_2);
                break;
            }
        }
        if (route == null) {
            return null;
        }
        if (fromPath === false && route.definition.indexOf('?') > -1) {
            ruta.navigate(route.definition, {
                extend: true,
                silent: true,
                replace: true
            });
        }
        return route;
    };
    ViewMap.bindRouter = function (viewManager, model, ctx) {
        var viewmap = ViewMap.ensure(viewManager, model, ctx);
        if (viewmap == null) {
            console.error('Viewmap is undefined');
            return;
        }
        if (viewManager.xNested === true && viewManager.isNested() === true) {
            return;
        }
        viewmap.each(function (view) {
            ruta.add(view.route, function (route) {
                var current = route.current, path = current.path, params = current.params;
                viewManager.navigate(path, null, { params: params });
            });
        });
    };
    ;
    return ViewMap;
}());
exports.ViewMap = ViewMap;
;
function obj_default(a, b) {
    if (b == null) {
        return a;
    }
    if (a == null) {
        return b;
    }
    for (var key in b) {
        if (a[key] == null) {
            a[key] = b[key];
        }
    }
    return a;
}
;

    function isObject(x) {
        return x != null && typeof x === 'object' && x.constructor === Object;
    }
    if (isObject(_src_class_ViewMap) && isObject(module.exports)) {
        Object.assign(_src_class_ViewMap, module.exports);
    } else {
        _src_class_ViewMap = module.exports;
    }

    ;
}());

// end:source ./ModuleSimplified.js


// source ./ModuleSimplified.js
var _src_compo_Controls_exports;
(function () {
    // ensure AMD is not active for the model, so that any UMD exports as commonjs
    var define = null;
    var exports = {};
    var module = { exports: exports };
    "use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ControlsTemplates = void 0;
exports.ControlsTemplates = "\n// source Notification.mask\nlet Notification as (div) {\n\t\n\tslot formNotification () {\n\t\tvar form = this.closest('a:form');\n\t\tif (!form.scope.notificationMsg) {\n\t\t\treturn;\n\t\t}\n\t\tvar el = this.$.get(0);\n\t\tif (el) {\n\t\t\tel.scrollIntoView(true);\n\t\t}\n\t}\n\t\n\t@if (template) {\n\t\t@template;\n\t}\n\t@else {\n\t\t+if (notificationMsg) {\n\t\t\t.alert.alert-~[bind: $scope.notificationType] > '~[bind: $scope.notificationMsg ]'\n\t\t}\n\t}\n}\n// end:source Notification.mask\n// source Progress.mask\nlet Progress {\n\tvar value = -1;\n\tvar progress = false;\n\n\tslot viewActivity (sender, type, percent) {\n\t\tif (type === 'start') {\n\t\t\tthis.scope.progress = true;\n\t\t}\n\t\tif (type === 'end') {\n\t\t\tthis.scope.progress = false;\n\t\t}\n\t\tif (type === 'progress' && typeof percent === 'number') {\n\t\t\tthis.scope.value = percent;\n\t\t}\n\t}\n\n\t.-a-views-progress style='display: ~[bind: $scope.progress ? \"block\" : \"none\" ]'{\n\n\t\tprogress value='~[bind: $scope.value == -1 ? null : $scope.value]' max=100;\n\n\t\tstyle scoped {\n\t\t\tprogress {\n\t\t\t\tdisplay: block;\n\t\t\t\tmargin: auto;\n\t\t\t\twidth: 98%;\n\t\t\t\theight: 3px;\n\t\t\t}\n\t\t}\n\t}\n}\n// end:source Progress.mask\n";
;

    function isObject(x) {
        return x != null && typeof x === 'object' && x.constructor === Object;
    }
    if (isObject(_src_compo_Controls_exports) && isObject(module.exports)) {
        Object.assign(_src_compo_Controls_exports, module.exports);
    } else {
        _src_compo_Controls_exports = module.exports;
    }

    ;
}());

// end:source ./ModuleSimplified.js


// source ./ModuleSimplified.js
var _src_compo_View;
(function () {
    // ensure AMD is not active for the model, so that any UMD exports as commonjs
    var define = null;
    var exports = {};
    var module = { exports: exports };
    "use strict";
var __extends = (this && this.__extends) || (function () {
    var extendStatics = function (d, b) {
        extendStatics = Object.setPrototypeOf ||
            ({ __proto__: [] } instanceof Array && function (d, b) { d.__proto__ = b; }) ||
            function (d, b) { for (var p in b) if (b.hasOwnProperty(p)) d[p] = b[p]; };
        return extendStatics(d, b);
    };
    return function (d, b) {
        extendStatics(d, b);
        function __() { this.constructor = d; }
        d.prototype = b === null ? Object.create(b) : (__.prototype = b.prototype, new __());
    };
})();
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ViewCompo = void 0;
var view_NONE = 1;
var view_DETACHED = 2;
var view_ATTACHED = 3;
var view_VISIBLE = 4;
var view_HIDDEN = 5;
var ViewCompo = /** @class */ (function (_super) {
    __extends(ViewCompo, _super);
    function ViewCompo() {
        var _this = _super !== null && _super.apply(this, arguments) || this;
        _this.xDefault = '';
        // Hides view when not visible
        _this.xDisplay = false;
        _this.xDetach = true;
        _this.xRecycle = false;
        _this.tagName = 'div';
        _this.attr = {
            class: 'v-view'
        };
        _this.state = view_NONE;
        return _this;
    }
    // meta: {
    //     attributes: {
    //         'default': {
    //             default: '',
    //             type: 'string'
    //         },
    //         'display': {
    //             description: 'Hides view when not visible',
    //             default: false,
    //             type: 'boolean'
    //         },
    //         'detach': true,
    //         'recycle': false,
    //     }
    // },
    ViewCompo.prototype.viewDeactivation = function () {
        if (this.state === view_HIDDEN) {
            return false;
        }
        this.state = view_HIDDEN;
    };
    ViewCompo.prototype.onRenderStart = function () {
    };
    ViewCompo.prototype.hide_ = function () {
        var _this = this;
        return this.hide().then(function () {
            if (_this.xRecycle === true) {
                _this.remove();
                return;
            }
            if (_this.xDetach === true) {
                _this.state = view_DETACHED;
                var fn = _this.$.detach || _this.$.remove;
                fn.call(_this.$);
            }
        });
    };
    ViewCompo.prototype.show_ = function () {
        if (this.state <= view_ATTACHED) {
            this.parent.$.append(this.$);
        }
        if (this.state === view_NONE) {
            this.emitIn('domInsert');
            this.state = view_ATTACHED;
        }
        return this.show();
    };
    ViewCompo.prototype.hide = function () {
        // let isVisible = this.display
        //     ? view_VISIBLE
        //     : view_HIDDEN;
        // if (isVisible === view_HIDDEN) {
        //     this.$.hide();
        // }
        return (new mask.class.Deferred()).resolve();
    };
    ViewCompo.prototype.show = function () {
        // let isVisible = this.display
        //     ? view_VISIBLE
        //     : view_HIDDEN;
        // if (isVisible === view_VISIBLE) {
        //     this.$.show();
        // }
        return (new mask.class.Deferred()).resolve();
    };
    __decorate([
        mask.deco.attr({ default: '', type: 'string', name: 'default' })
    ], ViewCompo.prototype, "xDefault", void 0);
    __decorate([
        mask.deco.attr({ default: false, type: 'boolean', name: 'display' })
    ], ViewCompo.prototype, "xDisplay", void 0);
    __decorate([
        mask.deco.attr({ default: true, type: 'boolean', name: 'detach' })
    ], ViewCompo.prototype, "xDetach", void 0);
    __decorate([
        mask.deco.attr({ default: false, type: 'boolean', name: 'recycle' })
    ], ViewCompo.prototype, "xRecycle", void 0);
    __decorate([
        mask.deco.slot()
    ], ViewCompo.prototype, "viewDeactivation", null);
    return ViewCompo;
}(mask.Component));
exports.ViewCompo = ViewCompo;
;
;

    function isObject(x) {
        return x != null && typeof x === 'object' && x.constructor === Object;
    }
    if (isObject(_src_compo_View) && isObject(module.exports)) {
        Object.assign(_src_compo_View, module.exports);
    } else {
        _src_compo_View = module.exports;
    }

    ;
}());

// end:source ./ModuleSimplified.js


// source ./ModuleSimplified.js
var _src_class_ViewChanger;
(function () {
    // ensure AMD is not active for the model, so that any UMD exports as commonjs
    var define = null;
    var exports = {};
    var module = { exports: exports };
    "use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ViewChanger = void 0;
var ViewChanger = /** @class */ (function () {
    function ViewChanger(viewManager) {
        this.vm = null;
        this.vm = viewManager;
    }
    ViewChanger.prototype.show = function (route, prevRoute, isInitial) {
        var _this = this;
        var show = this.getShow(route, prevRoute);
        var hide = this.getHide(prevRoute, route);
        if (show.parallel) {
            this.hide_(hide, prevRoute);
            this.show_(show, route, isInitial);
            return;
        }
        this
            .hide_(hide, prevRoute)
            .then(function () { return _this.show_(show, route, isInitial); });
    };
    ViewChanger.prototype.show_ = function (ani, route, isInitial) {
        var _this = this;
        return mask.class.Deferred.run(function (resolve) {
            _this
                .vm
                .showCompo_(route.value.compo, isInitial)
                .then(function () {
                var el = route.value.compo.$[0];
                ani.start(resolve, el, { route: route, isInitial: isInitial });
            });
        });
    };
    ViewChanger.prototype.hide_ = function (ani, route) {
        var _this = this;
        return mask.class.Deferred.run(function (resolve) {
            if (route.value.compo == null) {
                resolve();
                return;
            }
            ani.start(function () {
                _this.vm.hideCompo_(route.value.compo).then(resolve);
            }, route.value.compo.$[0], { route: route });
        });
    };
    ViewChanger.prototype.getShow = function (route, beforeRoute) {
        return this.getAniForRoute(route, 'show', beforeRoute);
    };
    ViewChanger.prototype.getHide = function (route, nextRoute) {
        return this.getAniForRoute(route, 'hide', nextRoute);
    };
    ViewChanger.prototype.getAniForCompo = function (compo, id, pairedRouteDefinition) {
        return findAnimation(compo, id, pairedRouteDefinition);
    };
    ViewChanger.prototype.getAniForRoute = function (route, id, anchorRoute) {
        var pairedDef = anchorRoute.definition;
        var ani = this.getAniForCompo(route.value.compo, id, pairedDef);
        if (ani == null) {
            ani = this.getAniForCompo(this.vm, id, pairedDef);
        }
        return ani ? ani : Default;
    };
    return ViewChanger;
}());
exports.ViewChanger = ViewChanger;
;
var Default = {
    attr: {},
    start: function (cb) {
        cb();
    }
};
function findAnimation(owner, id, pairedRouteDefinition) {
    if (owner == null) {
        return null;
    }
    var compos = owner.components;
    if (compos == null) {
        return null;
    }
    var imax = compos.length, i = -1, default_ = null;
    while (++i < imax) {
        var compo = compos[i];
        var name = compo.compoName || compo.tagName;
        if (name === 'imports' || name === 'import') {
            var ani = findAnimation(compo, id, pairedRouteDefinition);
            if (ani) {
                return ani;
            }
        }
        if (name === 'Animation' && compo.attr.id === id) {
            var for_ = compo.attr.for;
            if (for_ == null && default_ == null) {
                default_ = compo;
            }
            if (for_ === pairedRouteDefinition) {
                return compo;
            }
        }
    }
    return default_;
}
;

    function isObject(x) {
        return x != null && typeof x === 'object' && x.constructor === Object;
    }
    if (isObject(_src_class_ViewChanger) && isObject(module.exports)) {
        Object.assign(_src_class_ViewChanger, module.exports);
    } else {
        _src_class_ViewChanger = module.exports;
    }

    ;
}());

// end:source ./ModuleSimplified.js


// source ./ModuleSimplified.js
var _src_class_ActivityTracker;
(function () {
    // ensure AMD is not active for the model, so that any UMD exports as commonjs
    var define = null;
    var exports = {};
    var module = { exports: exports };
    "use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ActivityTracker = void 0;
var ActivityTracker = /** @class */ (function () {
    function ActivityTracker(viewManager) {
        this.tickStart = null;
        this.tickEnd = null;
        this.vm = null;
        this.history = [];
        this.routes = [];
        this.activityCounter = 0;
        this.isBusy = false;
        this.vm = viewManager;
    }
    ActivityTracker.prototype.show = function (route, loaderFn) {
        var _this = this;
        var i = this.routes.indexOf(route), dfr;
        if (i === -1) {
            route.dfr = dfr = loaderFn();
            this.routes.push(route);
        }
        else {
            dfr = this.routes[i].dfr;
        }
        this.history.push({ current: route.current, route: route });
        this._requestProgressStart();
        return dfr
            .done(function () { return _this._requestProgressEnd(route); })
            .fail(function (error) { return console.error(error); });
    };
    ActivityTracker.prototype.clear = function (route) {
        var i = this.routes.indexOf(route);
        if (i === -1)
            return;
        route.dfr = null;
        route.value.compo = null;
        this.routes.splice(i, 1);
    };
    ActivityTracker.prototype._requestProgressStart = function (route) {
        this._activity(1, route);
    };
    ActivityTracker.prototype._requestProgressEnd = function (route) {
        this._activity(-1, route);
    };
    ActivityTracker.prototype._cancelProgressStart = function () {
        clearTimeout(this.tickStart);
    };
    ActivityTracker.prototype._cancelProgressEnd = function () {
        clearTimeout(this.tickEnd);
    };
    ActivityTracker.prototype._progressStart = function (route) {
        this._cancelProgressStart();
        this._cancelProgressEnd();
        this.isBusy = true;
        this.vm.emitIn('viewActivity', 'start');
    };
    ActivityTracker.prototype._progressEnd = function (route) {
        // if (route != null && this.current !== route) {
        //     return;
        // }
        this._cancelProgressStart();
        this._cancelProgressEnd();
        this.isBusy = false;
        this.vm.emitIn('viewActivity', 'end');
    };
    ActivityTracker.prototype._activity = function (val, route) {
        this._cancelProgressEnd();
        this._cancelProgressStart();
        if ((this.activityCounter += val) < 0) {
            this.activityCounter = 0;
        }
        var shouldBeBusy = this.activityCounter > 0;
        if (shouldBeBusy === this.isBusy) {
            return;
        }
        if (shouldBeBusy) {
            this.tickStart = setTimeout(this._progressStart.bind(this, route));
        }
        else {
            this.tickEnd = setTimeout(this._progressEnd.bind(this, route));
        }
    };
    Object.defineProperty(ActivityTracker.prototype, "current", {
        get: function () {
            var track = this.history[this.history.length - 1];
            return track && track.route;
        },
        enumerable: false,
        configurable: true
    });
    ActivityTracker.prototype.back = function () {
        this.history.pop();
        return this.history.pop();
    };
    return ActivityTracker;
}());
exports.ActivityTracker = ActivityTracker;
;
;

    function isObject(x) {
        return x != null && typeof x === 'object' && x.constructor === Object;
    }
    if (isObject(_src_class_ActivityTracker) && isObject(module.exports)) {
        Object.assign(_src_class_ActivityTracker, module.exports);
    } else {
        _src_class_ActivityTracker = module.exports;
    }

    ;
}());

// end:source ./ModuleSimplified.js


// source ./ModuleSimplified.js
var _src_compo_ViewManager;
(function () {
    // ensure AMD is not active for the model, so that any UMD exports as commonjs
    var define = null;
    var exports = {};
    var module = { exports: exports };
    "use strict";
var __extends = (this && this.__extends) || (function () {
    var extendStatics = function (d, b) {
        extendStatics = Object.setPrototypeOf ||
            ({ __proto__: [] } instanceof Array && function (d, b) { d.__proto__ = b; }) ||
            function (d, b) { for (var p in b) if (b.hasOwnProperty(p)) d[p] = b[p]; };
        return extendStatics(d, b);
    };
    return function (d, b) {
        extendStatics(d, b);
        function __() { this.constructor = d; }
        d.prototype = b === null ? Object.create(b) : (__.prototype = b.prototype, new __());
    };
})();
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __spreadArrays = (this && this.__spreadArrays) || function () {
    for (var s = 0, i = 0, il = arguments.length; i < il; i++) s += arguments[i].length;
    for (var r = Array(s), k = 0, i = 0; i < il; i++)
        for (var a = arguments[i], j = 0, jl = a.length; j < jl; j++, k++)
            r[k] = a[j];
    return r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ViewManagerCompo = void 0;
var path_1 = _src_utils_path;
var ViewMap_1 = _src_class_ViewMap;
var exports_1 = _src_compo_Controls_exports;
var View_1 = _src_compo_View;
var ViewChanger_1 = _src_class_ViewChanger;
var ActivityTracker_1 = _src_class_ActivityTracker;
var ViewManagerCompo = /** @class */ (function (_super) {
    __extends(ViewManagerCompo, _super);
    function ViewManagerCompo() {
        var _this = _super.call(this) || this;
        _this.tagName = 'div';
        _this.attr = {
            style: 'position: relative',
            class: 'v-manager',
            path: null,
        };
        _this.xBase = '';
        _this.xViewmap = null;
        _this.xRouting = true;
        _this.xNested = true;
        _this.meta = {
            // attributes: {
            //     base: '',
            //     viewmap: '',
            //     routing: true,
            //     nested: true
            // },
            serializeScope: true
        };
        _this.scope = {
            notificationMsg: '',
            notificationType: '',
            viewmap: null
        };
        _this.routes = null;
        _this.route = null;
        _this.next = null;
        _this.viewmap = null;
        _this.routes = new ruta.Collection;
        return _this;
    }
    ViewManagerCompo.prototype.serializeScope = function () {
        return JSON.stringify(this.scope);
    };
    ViewManagerCompo.prototype.viewNavigate = function (sender, path, model, route) {
        var _a;
        if (sender === this) {
            return;
        }
        var current = this.route;
        var compo = (_a = current === null || current === void 0 ? void 0 : current.value) === null || _a === void 0 ? void 0 : _a.compo;
        this.navigate(path, model, {
            defaultView: false,
            fromParent: true,
            params: (route === null || route === void 0 ? void 0 : route.current.params) || null
        });
        return false;
    };
    ViewManagerCompo.prototype.viewActivation = function (sender) {
        if (sender === this)
            return;
        var compo = this.route && this.route.value && this.route.value.compo;
        if (compo) {
            //compo.emitIn('viewActivation', this);
        }
        return false;
    };
    ViewManagerCompo.prototype.viewDeactivation = function (sender) {
        if (sender === this)
            return;
        var compo = this.route && this.route.value && this.route.value.compo;
        if (compo) {
            compo.emitIn('viewDeactivation', this);
        }
        return false;
    };
    ViewManagerCompo.prototype.back = function (sender) {
        var track = this.activityTracker.back();
        this.navigate(track.current.path);
    };
    ViewManagerCompo.prototype.activity = function (type) {
        var args = [];
        for (var _i = 1; _i < arguments.length; _i++) {
            args[_i - 1] = arguments[_i];
        }
        this.emitIn.apply(this, __spreadArrays(['views:activity', type], args));
    };
    ViewManagerCompo.prototype.onRenderStart = function (model, ctx) {
        var _this = this;
        var _a;
        ViewMap_1.ViewMap.ensure(this, model, ctx);
        ViewMap_1.ViewMap.createRoutes(this);
        var path = path_1.path_getCurrent(ctx);
        var _b = ViewMap_1.ViewMap.getRouteByPathOrDefault(this, path), route = _b.route, isDefault = _b.isDefault;
        var params = (_a = route === null || route === void 0 ? void 0 : route.current) === null || _a === void 0 ? void 0 : _a.params;
        if (params) {
            if (ctx.params == null) {
                ctx.params = {};
            }
            mask.obj.extend(ctx.params, params);
        }
        // Save for later use in onRenderEnd (as this fn can be on server-side)
        this.attr.path = path;
        this.route = route;
        this.initialAsDefault = isDefault;
        this.nodes = mask.j()
            .add(this.getCompo_('Notification'))
            .add(this.getCompo_('Progress'))
            .add(this.getCompo_('Animation'), false);
        if (route == null) {
            return;
        }
        var viewData = route.value;
        if (viewData.path == null) {
            this.nodes.add(viewData.getNodes() || mask.j());
            return;
        }
        var resume = mask.Compo.pause(this, ctx);
        this
            .loadView(route, model)
            .done(function (route) {
            _this.nodes.add(viewData.getNodes() || mask.j());
            resume();
        })
            .fail(function () { return resume(); });
    };
    ViewManagerCompo.prototype.onRenderStartClient = function (model, ctx) {
        ViewMap_1.ViewMap.ensure(this, model, ctx);
        ViewMap_1.ViewMap.createRoutes(this);
    };
    ViewManagerCompo.prototype.onRenderEndServer = function () {
        this.scope.viewmap = this.viewmap.toJSON();
    };
    ViewManagerCompo.prototype.onRenderEnd = function (elements, model, ctx) {
        var _this = this;
        this.activityTracker = new ActivityTracker_1.ActivityTracker(this);
        this.viewChanger = new ViewChanger_1.ViewChanger(this);
        this.ctx = ctx;
        if (this.xRouting) {
            ViewMap_1.ViewMap.bindRouter(this, model, ctx);
        }
        if (this.route == null && this.attr.path != null) {
            var _a = ViewMap_1.ViewMap.getRouteByPathOrDefault(this, this.attr.path), route = _a.route, isDefault = _a.isDefault;
            this.route = route;
            this.initialAsDefault = isDefault;
        }
        if (this.route == null) {
            return;
        }
        var viewData = this.route.value;
        if (this.initialAsDefault && Boolean(viewData.navigateDefault) && ruta.getBackStack().length === 0) {
            ruta.navigate(this.route.current.path, {
                replace: true,
                silent: true,
            });
        }
        var compo = this.find('View');
        if (compo != null) {
            compo.emitIn('viewActivation', this);
        }
        viewData.compo = compo;
        this.activityTracker.show(this.route, function () { return mask.Compo.await(_this); });
    };
    ViewManagerCompo.prototype.getCtx = function (route) {
        var ctx = mask.obj.extend(null, this.ctx);
        ctx.params = route.current.params;
        return ctx;
    };
    ViewManagerCompo.prototype.isNested = function () {
        var owner = mask.Compo.closest(this.parent, 'ViewManager');
        return owner != null;
    };
    ViewManagerCompo.prototype.navigate = function (path, model, opts) {
        var _this = this;
        var route = ViewMap_1.ViewMap.getRouteByPathOrCurrentOrDefault(this, path, opts === null || opts === void 0 ? void 0 : opts.params);
        var dfr = new mask.class.Deferred;
        if (route == null) {
            return dfr.reject("View not found: " + path);
        }
        var initial = route.value.compo == null;
        if (route === this.route) {
            if (initial === false) {
                route.value.compo.emitIn('viewNavigate', path, model, route);
            }
            if (opts && opts.fromParent === true && route.value.compo) {
                route.value.compo.emitIn('viewActivation', this);
            }
            return dfr.resolve(route);
        }
        return this
            .activityTracker
            .show(route, function () { return _this.loadView(route, model).then(function () { return _this.renderView(route, model); }); })
            .done(function () {
            if (initial === false) {
                route.value.compo.emitIn('viewNavigate', path);
            }
            _this.performShow(route, initial);
        });
    };
    ViewManagerCompo.prototype.hideCompo_ = function (compo) {
        if (compo == null)
            return;
        compo.emitIn('viewDeactivation', this);
        return compo.hide_();
    };
    ViewManagerCompo.prototype.showCompo_ = function (compo, isInitial) {
        var _this = this;
        return compo
            .show_()
            .then(function () { return compo.emitIn('viewActivation', _this); });
    };
    ViewManagerCompo.prototype.emit = function (type) {
        var _a;
        var args = [];
        for (var _i = 1; _i < arguments.length; _i++) {
            args[_i - 1] = arguments[_i];
        }
        (_a = mask.Compo.pipe('views')).emit.apply(_a, __spreadArrays([type, this], args));
    };
    ViewManagerCompo.prototype.loadView = function (route, model) {
        return mask.class.Deferred.run(function (resolve, reject) {
            var viewData = route.value;
            if (viewData.viewNode != null) {
                resolve(route);
                return;
            }
            var path = viewData.path;
            mask
                .Module
                .createModule(new mask.Module.Endpoint(path, 'mask'), null, null)
                .loadModule()
                .fail(reject)
                .done(function (module) {
                var nodes = module.exports.__nodes__;
                viewData.createViewNode(nodes);
                resolve(route);
            });
        });
    };
    ViewManagerCompo.prototype.renderView = function (route, model) {
        var _this = this;
        return mask.class.Deferred.run(function (resolve, reject, dfr) {
            if (route.value.compo) {
                resolve(route);
                return;
            }
            var ctx = _this.getCtx(route);
            mask.renderAsync(route.value.getNodes(), model || _this.model, ctx, null, _this)
                .done(function (frag, compo) {
                var last = compo.components[compo.components.length - 1];
                var view = mask.Compo.prototype.find.call(last, 'View');
                route.value.compo = view;
                resolve(route);
            });
        });
    };
    ViewManagerCompo.prototype.performShow = function (route, isInitial) {
        var current = this.route;
        if (current === route) {
            return;
        }
        this.route = route;
        this.viewChanger.show(route, current, isInitial);
        if (current != null && current.value.compo != null) {
            if (current.value.compo.xRecycle === true) {
                this.activityTracker.clear(current);
            }
        }
    };
    ViewManagerCompo.prototype.notify = function (type, message) {
        if (arguments.length === 0) {
            type = message = '';
        }
        this.scope.notificationType = type;
        this.scope.notificationMsg = message;
        this.emitIn('formNotification', { type: type, message: message });
    };
    ViewManagerCompo.prototype.getCompo_ = function (name, shouldCreate) {
        if (shouldCreate === void 0) { shouldCreate = true; }
        var set = mask.j(this).children(name);
        if (shouldCreate === false) {
            return set;
        }
        return set.length === 0 ? mask.j(name) : set;
    };
    ViewManagerCompo.prototype.throw_ = function (error) {
        this.nodes = mask.parse("\n            div style='background: red; color: white; padding: 15px; font-weight: bold' {\n                \"" + error.message + "\"\n            }\n        ");
    };
    ViewManagerCompo.prototype.errored_ = function (error) {
        this.activity('end');
        this.activity('error', error);
        this.notify('danger', error.message || String(error));
    };
    __decorate([
        mask.deco.attr({ default: '', type: 'string', name: 'base' })
    ], ViewManagerCompo.prototype, "xBase", void 0);
    __decorate([
        mask.deco.attr({ default: '', type: 'string', name: 'viewmap' })
    ], ViewManagerCompo.prototype, "xViewmap", void 0);
    __decorate([
        mask.deco.attr({ default: true, type: 'boolean', name: 'routing' })
    ], ViewManagerCompo.prototype, "xRouting", void 0);
    __decorate([
        mask.deco.attr({ default: true, type: 'boolean', name: 'nested' })
    ], ViewManagerCompo.prototype, "xNested", void 0);
    __decorate([
        mask.deco.slot()
    ], ViewManagerCompo.prototype, "viewNavigate", null);
    __decorate([
        mask.deco.slot()
    ], ViewManagerCompo.prototype, "viewActivation", null);
    __decorate([
        mask.deco.slot()
    ], ViewManagerCompo.prototype, "viewDeactivation", null);
    __decorate([
        mask.deco.slot()
    ], ViewManagerCompo.prototype, "back", null);
    return ViewManagerCompo;
}(mask.Component));
exports.ViewManagerCompo = ViewManagerCompo;
;
mask.registerHandler('ViewManager', ViewManagerCompo);
mask.define(ViewManagerCompo, 'View', View_1.ViewCompo);
mask.define(ViewManagerCompo, exports_1.ControlsTemplates);
;

    function isObject(x) {
        return x != null && typeof x === 'object' && x.constructor === Object;
    }
    if (isObject(_src_compo_ViewManager) && isObject(module.exports)) {
        Object.assign(_src_compo_ViewManager, module.exports);
    } else {
        _src_compo_ViewManager = module.exports;
    }

    ;
}());

// end:source ./ModuleSimplified.js

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var ViewManager_1 = _src_compo_ViewManager;
Object.defineProperty(exports, "ViewManagerCompo", { enumerable: true, get: function () { return ViewManager_1.ViewManagerCompo; } });


}));

/* jshint -W053 */


// source ../src/umd-head.js
(function (root, factory) {
    'use strict';

    if (root == null && typeof global !== 'undefined'){
        root = global;
    }

	var construct = function(){
            return factory(root, root.mask);
        };

    if (typeof exports === 'object') {
        module.exports = construct();
    } else if (typeof define === 'function' && define.amd) {
        define(construct);
    } else {
        var Lib = construct();

		for (var key in Lib) {
			root.mask[key] = Lib[key];
		}
    }
}(this, function (global, mask) {
    'use strict';

// end:source ../src/umd-head.js

	// source ../src/vars.js
	var style = document.createElement('div').style,
		prfx = (function() {
	
			if ('transform' in style) {
				return '';
			}
			if ('webkitTransform' in style) {
				return 'webkit';
			}
			if ('MozTransform' in style) {
				return 'Moz';
			}
			if ('OTransform' in style) {
				return 'O';
			}
			if ('msTransform' in style) {
				return 'ms';
			}
			return '';
	
		}()),
		supportTransitions = (function(){
			var array = [
				'transition' ,
				'webkitTransition',
				'MozTransition',
				'OTransition',
				'msTransition'
			];
			
			for (var i = 0, x, imax = array.length; i < imax; i++){
				if (array[i] in style) {
					return true;
				}
			}
			
			return false;
		
		}()),
		vendorPrfx = prfx ? '-' + prfx.toLowerCase() + '-' : '',
		getTransitionEndEvent = function() {
			var el = document.createElement('div'),
				transitions = {
					'transition': 'transitionend',
					'OTransition': 'oTransitionEnd',
					'msTransition': 'msTransitionEnd',
					'MozTransition': 'transitionend',
					'WebkitTransition': 'webkitTransitionEnd'
				},
				event = null;
	
			for (var t in transitions) {
				if (style[t] !== undefined) {
					event = transitions[t];
					break;
				}
			}
	
			getTransitionEndEvent = function() {
				return event;
			};
	
			return getTransitionEndEvent();
		},
		I = {
			prop: vendorPrfx + 'transition-property',
			duration: vendorPrfx + 'transition-duration',
			timing: vendorPrfx + 'transition-timing-function',
			delay: vendorPrfx + 'transition-delay'
		};
		
	var env_isMoz = 'MozTransition' in style,
		env_isMs = 'msTransition' in style;
	
	// end:source ../src/vars.js
    
    // source ../src/utils/arr.js
    function arr_isArray(arr) {
        return arr instanceof Array;
    }
    // end:source ../src/utils/arr.js
    // source ../src/utils/fn.js
    function fn_isFunction(fn) {
        return typeof fn === 'function';
    }
    
    function fn_proxy(ctx, fn) {
        return function(){
    		switch(arguments.length){
    			case 0:
    				return fn.call(ctx);
    			case 1:
    				return fn.call(ctx, arguments[0]);
    			case 2:
    				return fn.call(ctx, arguments[1]);
    			default:
    				return fn.apply(ctx, arguments);		
    		}
    	};
    }
    // end:source ../src/utils/fn.js
    
	// source ../src/model/Model.js
	
	// source Transform.js
	
	var TransformModel = (function() {
		var regexp = /([\w]+)\([^\)]+\)/g;
	
		function extract(str) {
			var props = null;
			regexp.lastIndex = 0;
			while (1) {
				var match = regexp.exec(str);
				if (!match) {
					return props;
				}
				(props || (props = {}))[match[1]] = match[0];
			}
		}
	
		function stringify(props) {
			var keys = Object.keys(props).sort().reverse();
			for (var i = 0; i < keys.length; i++) {
				keys[i] = props[keys[i]];
			}
			return keys.join(' ');
		}
	
		function TransformModel() {
			this.transforms = {};
		}
	
		TransformModel.prototype = {
			constructor: TransformModel,
			handle:  function(data) {
				var start = extract(data.from),
					end = extract(data.to),
					prop = null;
	
				if (start) {
					for (prop in this.transforms) {
						if (prop in start === false) {
							//console.log('from', prop, this.transforms[prop]);
							start[prop] = this.transforms[prop];
						}
					}
					data.from = stringify(start);
	
					for (prop in start) {
						this.transforms[prop] = start[prop];
					}
				}
	
				for (prop in this.transforms) {
					if (prop in end === false) {
						end[prop] = this.transforms[prop];
					}
				}
				data.to = stringify(end);
	
				for (prop in end) {
					this.transforms[prop] = end[prop];
				}
			}
		};
		
		return TransformModel;
	})();
	
	// end:source Transform.js
	// source TimingFns.js
	var TimingFns = {
		'linear': null,
		'ease': null,
		'ease-in': null,
		'ease-out': null,
		'ease-in-out': null,
		easeInSine: 'cubic-bezier(0.47, 0, 0.745, 0.715)',
		easeOutSine: 'cubic-bezier(0.39, 0.575, 0.565, 1)',
		easeInOutSine: 'cubic-bezier(0.445, 0.05, 0.55, 0.95)',
		easeInQuad: 'cubic-bezier(0.55, 0.085, 0.68, 0.53)',
		easeOutQuad: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
		easeInOutQuad: 'cubic-bezier(0.455, 0.03, 0.515, 0.955)',
		easeInCubic: 'cubic-bezier(0.55, 0.055, 0.675, 0.19)',
		easeOutCubic: 'cubic-bezier(0.215, 0.61, 0.355, 1)',
		easeInOutCubic: 'cubic-bezier(0.645, 0.045, 0.355, 1)',
		easeInQuart: 'cubic-bezier(0.895, 0.03, 0.685, 0.22)',
		easeOutQuart: 'cubic-bezier(0.165, 0.84, 0.44, 1)',
		easeInOutQuart: 'cubic-bezier(0.77, 0, 0.175, 1)',
		easeInQuint: 'cubic-bezier(0.755, 0.05, 0.855, 0.06)',
		easeOutQuint: 'cubic-bezier(0.23, 1, 0.32, 1)',
		easeInOutQuint: 'cubic-bezier(0.86, 0, 0.07, 1)',
		easeInExpo: 'cubic-bezier(0.95, 0.05, 0.795, 0.035)',
		easeOutExpo: 'cubic-bezier(0.19, 1, 0.22, 1)',
		easeInOutExpo: 'cubic-bezier(1, 0, 0, 1)',
		easeInCirc: 'cubic-bezier(0.6, 0.04, 0.98, 0.335)',
		easeOutCirc: 'cubic-bezier(0.075, 0.82, 0.165, 1)',
		easeInOutCirc: 'cubic-bezier(0.785, 0.135, 0.15, 0.86)',
		easeInBack: 'cubic-bezier(0.6, -0.28, 0.735, 0.045)',
		easeOutBack: 'cubic-bezier(0.175, 0.885, 0.32, 1.275)',
		easeInOutBack: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)'
	};
	// end:source TimingFns.js
	// source Data.js
	var ModelData = (function() {
	
		var vendorProperties = {
			'transform': null
		};
	
		function parse(model) {
			var arr = model.split(/ *\| */g),
				data = {},
				length = arr.length;
	
			data.prop = arr[0] in vendorProperties
				? vendorPrfx + arr[0]
				: arr[0]
				;
	
			var vals = arr[1].split(/ *> */);
	
			if (vals[0]) {
				data.from = vals[0];
			}
	
			data.to = vals[vals.length - 1];
	
			if (length > 2) {
				var info = /(\d+m?s)?\s*([a-z]+[^\s]*)?\s*(\d+m?s)?/.exec(arr[2]);
				if (info != null) {
					data.duration = info[1] || '200ms';
					data.timing = info[2] || 'linear';
					data.delay = info[3] || '0';
	
					return data;
				}
			}
			data.duration = '200ms';
			data.timing = 'linear';
			data.delay = '0';
	
			var timing = TimingFns[data.timing];
			if (timing != null) {
				data.timing = timing;
			}
			return data;
		}
	
		function ModelData(data, parent) {
			this.parent = parent;
	
			this.transformModel = parent && parent.transformModel || new TransformModel();
	
			var model = data.model || data;
	
			if (arr_isArray(model)) {
				this.model = [];
				for (var i = 0, length = model.length; i < length; i++) {
					this.model.push(new ModelData(model[i], this));
				}
			} else if (model instanceof Object) {
	
				if (model === data) {
					console.error('Animation Object Model has no "model" property', data);
					this.modelCount = this.nextCount = this.state = 0;
					return;
				}
	
				this.model = [new ModelData(model, this)];
			} else if (typeof model === 'string') {
				this.model = parse(model);
	
				if (~this.model.prop.indexOf('transform')) {
					this.transformModel.handle(this.model);
				}
			}
	
			if (data.next != null) {
				this.next = new ModelData(data.next, this);
			}
	
			this.state = 0;
			this.nextCount = 0;
			this.modelCount = arr_isArray(this.model)
				? this.model.length
				: 1;
	
	
			if (this.next != null) {
				this.nextCount = arr_isArray(this.next)
					? this.next.length
					: 1;
			}
		}
	
		function model_resetMany(model) {
			var isarray = arr_isArray(model),
				length = isarray ? model.length : 1,
				x = null,
				i = 0;
			for (; isarray ? i < length : i < 1; i++) {
				x = isarray ? model[i] : model;
				x.reset && x.reset();
			}
		}
	
		function time_fromString(str){
			if (!str)
				return 0;
	
			if (str.indexOf('ms') !== -1)
				return parseInt(str);
	
			if (str.indexOf('s'))
				return parseFloat(str) * 1000;
	
			console.warn('<mask:animation> parsing time', str);
			return 0;
		}
	
		function model_getDuration(model) {
	
			var isarray = arr_isArray(model),
				length = isarray ? model.length : 1,
				x = null,
				i = 0,
				max = 0;
			for (; isarray ? i < length : i < 1; i++) {
				x = isarray ? model[i] : model;
	
	
				var ms;
	
				if (fn_isFunction(x.getDuration)) {
					ms = x.getDuration();
				} else {
	
					ms = time_fromString(model.duration) + time_fromString(model.delay);
				}
	
				if (ms > max)
					max = ms;
			}
	
			return max;
		}
	
		function model_getFinalCss(model, css){
			if (model == null)
				return;
	
			var isarray = arr_isArray(model),
				length = isarray ? model.length : 1,
				x = null,
				i = 0;
			for (; isarray ? i < length : i < 1; i++) {
				x = isarray ? model[i] : model;
	
	
				if (fn_isFunction(x.getFinalCss)) {
					x.getFinalCss(css);
					continue;
				}
	
				css[x.prop] = x.to;
			}
	
		}
	
		ModelData.prototype = {
			constructor: ModelData,
			reset: function() {
				this.state = 0;
				this.nextCount = 0;
				this.modelCount = arr_isArray(this.model)
					? this.model.length
					: 1;
	
	
				if (this.next != null) {
					this.nextCount = arr_isArray(this.next)
						? this.next.length
						: 1;
				}
	
				this.model && model_resetMany(this.model);
				this.next && model_resetMany(this.next);
			},
			getNext: function() {
				//-console.log('getNext', this.state, this.modelCount, this.nextCount, this.model.prop, this);
				if (this.state === 0) {
					this.state = 1;
					return this;
				}
	
				if (this.state === 1 && this.modelCount > 0) {
					--this.modelCount;
				}
				if (this.state === 1 && this.modelCount === 0) {
					this.state = 2;
					if (this.next) {
						return this.next;
					}
				}
				if (this.state === 2 && this.nextCount > 0) {
					--this.nextCount;
				}
	
				if (this.state === 2 && this.nextCount === 0 && this.parent) {
					return this.parent.getNext && this.parent.getNext();
				}
				return null;
			},
			getDuration: function(){
				var ms = 0;
	
				if (this.model)
					ms += model_getDuration(this.model);
	
				if (this.next)
					ms += model_getDuration(this.next);
	
				return ms;
			},
			getFinalCss: function(css){
				if (css == null) {
					css = {};
				}
	
				model_getFinalCss(this.model, css);
				model_getFinalCss(this.next, css);
	
				return css;
			}
		};
	
		return ModelData;
	}());
	
	// end:source Data.js
	// source Stack.js
	var Stack = (function() {
	
		function Stack() {
			this.arr = [];
		}
	
		Stack.prototype = {
			constructor: Stack,
			put: function(modelData) {
				if (modelData == null) {
					return false;
				}
	
				var next = modelData.getNext(),
					result = false,
					length, i;
	
				if (next == null) {
					return false;
				}
	
	
				if (arr_isArray(next)) {
					for (i = 0, length = next.length; i < length; i++) {
						if (this.put(next[i]) === true) {
							result = true;
						}
					}
					return result;
				}
	
				if (next.state === 0) {
					next.state = 1;
				}
	
				if (next.model instanceof Array) {
					result = false;
					for (i = 0, length = next.model.length; i < length; i++) {
						if (this.put(next.model[i]) === true) {
							result = true;
						}
					}
					return result;
				}
	
	
				/* Resolve css property if this already animating,
				* as we start new animation with this prop */
				this.resolve(next.model.prop);
	
				this.arr.push(next);
				return true;
			},
			resolve: function(prop) {
				for (var i = 0, x, length = this.arr.length; i < length; i++) {
					x = this.arr[i];
					if (x.model.prop === prop) { // XX strict compare
						this.arr.splice(i, 1);
						return this.put(x);
					}
				}
				return false;
			},
			getCss: function(startCss, css) {
				var i, length, key, x;
	
				for (i = 0, length = this.arr.length; i < length; i++) {
					x = this.arr[i];
					if ('from' in x.model) {
						startCss[x.model.prop] = x.model.from;
					}
					css[x.model.prop] = x.model.to;
	
					for (key in I) {
						(css[I[key]] || (css[I[key]] = [])).push(x.model[key]);
					}
				}
				for (key in I) {
					css[I[key]] = css[I[key]].join(',');
				}
			},
			clear: function() {
				this.arr.length = 0;
			}
		};
	
		return Stack;
	
	}());
	
	// end:source Stack.js
	
	
	var Model = (function() {
	
		var transitionNames = [
			'WebKitTransitionEvent',
			'mozTransitionEvent',
			'oTransitionEvent',
			'TransitionEvent'
		];
	
		var TransitionEvent,
			TransitionEventName;
	
		for (var i = 0; i < transitionNames.length; i++) {
			if (transitionNames[i] in window) {
				TransitionEventName = transitionNames[i];
				TransitionEvent = window[TransitionEventName];
				break;
			}
		}
		if (TransitionEventName == null) {
			TransitionEventName = 'TransitionEvent';
		}
	
		var ImmediateCss = {
				'display': 1,
				'font-family': 1,
				'visibility': 1
			};
	
	
		try {
			// check if valid constructor
			new TransitionEvent(getTransitionEndEvent(), {
				propertyName: 'opacity',
				bubbles: true,
				cancelable: true
			});
		} catch(e) {
			TransitionEvent = function(eventName, data){
				var event = document.createEvent(TransitionEventName),
					fn = 'init'
						+ TransitionEventName[0].toUpperCase()
						+ TransitionEventName.substring(1);
	
	
				event[fn](getTransitionEndEvent(), true, true, data.propertyName, 0);
				return event;
			};
	
		}
	
	
		function Model(models) {
			this.stack = new Stack();
			this.model = new ModelData(models);
	
			/**
			 * @Workaround - calculate duration in javascript, not to relay on transitionend event,
			 * as it could be not fired on some situations, like setting display:none to the parent.
			 *
			 * Should we wait till there were some more transition events, like transitioninterrupt.
			 */
			this.duration = this.model.getDuration();
	
			this._transitionEnd = fn_proxy(this, this._transitionEnd);
	
			this.finish = fn_proxy(this, this.finish);
			this.finishTimeout = null;
		}
	
		Model.prototype = {
			constructor: Model,
			start: function(element, onComplete) {
	
				this.element = element;
	
				if (supportTransitions === false) {
					this.apply(this.model.getFinalCss());
	
					onComplete && onComplete();
					return;
				}
	
				element.addEventListener(getTransitionEndEvent(), this._transitionEnd, false);
	
	
				var startCss = {},
					css = {};
	
				this.onComplete = onComplete;
				this.model.reset();
				this.stack.clear();
				this.stack.put(this.model);
				this.stack.getCss(startCss, css);
				this.apply(startCss, css);
	
	
				this.finishTimeout = setTimeout(this.finish, this.duration);
			},
	
			// alias
			stop: function(){
				this.finish();
			},
	
			finish: function(){
				if (this.element == null)
					return;
	
				this.element.style.setProperty(vendorPrfx + 'transition', 'none');
				this.element.removeEventListener(
					getTransitionEndEvent(), this._transitionEnd, false
				);
	
				var fn = this.onComplete;
				this.onComplete = null;
				this.element = null;
	
				if (fn_isFunction(fn))
					fn();
			},
			_transitionEnd: function(event) {
	
				// some other css3 transition could be in nested elements
				if (event.target !== event.currentTarget) {
					return;
				}
	
				if (this.stack.resolve(event.propertyName) === true) {
					var startCss = {},
						css = {};
	
					this.stack.getCss(startCss, css);
					this.apply(startCss, css);
					return;
				}
	
				//////if (this.stack.arr.length < 1) {
				//////
				//////	this.element.removeEventListener(getTransitionEndEvent(), this.transitionEnd, false);
				//////	this.onComplete && this.onComplete();
				//////}
	
	
			},
	
			apply: function(startCss, css) {
				startCss[vendorPrfx + 'transition'] = 'none';
	
				var style = this.element.style,
					element = this.element;
	
				if (startCss != null) {
					for (var key in startCss) {
						style.setProperty(key, startCss[key], '');
						//-style[key] = startCss[key];
					}
				}
	
	
	
	
				// Layout racing. (Better then just the setTimout(.., 0))
				getComputedStyle(element).width
	
				var fire;
				for (var key in css) {
					style.setProperty(key, css[key], '');
					if (ImmediateCss.hasOwnProperty(key)) {
						(fire || (fire = [])).push(key);
					}
				}
	
				if (fire == null || TransitionEvent == null)
					return;
	
				var eventName = getTransitionEndEvent();
				for (var i = 0; i < fire.length; i++) {
					var event = new TransitionEvent(eventName, {
						propertyName: fire[i],
						bubbles: true,
						cancelable: true
					});
					element.dispatchEvent(event);
				}
			}
		};
	
	
		return Model;
	}());
	
	// end:source ../src/model/Model.js
	// source ../src/Sprite.js
	var Sprite = (function() {
		var keyframes = {},
			vendor = null,
			initVendorStrings = function() {
				
				if (prfx) {
					vendor = {
						keyframes: "@" + vendorPrfx + "keyframes",
						AnimationIterationCount: prfx + 'AnimationIterationCount',
						AnimationDuration: prfx + 'AnimationDuration',
						AnimationTimingFunction: prfx + 'AnimationTimingFunction',
						AnimationFillMode: prfx + 'AnimationFillMode',
						AnimationName: prfx + 'AnimationName'
					};
				} else {
					vendor = {
						keyframes: "@keyframes",
						AnimationIterationCount: 'animationIterationCount',
						AnimationDuration: 'animationDuration',
						AnimationTimingFunction: 'animationTimingFunction',
						AnimationFillMode: 'animationFillMode',
						AnimationName: 'animationName'
					};
				}
			};
	
			return {
				/**
				 * {id, frameWidth, frames, frameStart?, property?}
				 */
				create: function(data) {
					if (vendor == null) {
						initVendorStrings();
					}
					if (keyframes[data.id] == null) {
	
						var pos = document.styleSheets[0].insertRule(vendor.keyframes + " " + data.id + " {}", 0),
							keyFrameAnimation = document.styleSheets[0].cssRules[pos],
							frames = data.frames - (data.frameStart || 0),
							step = 100 / frames,
							property = data.property || 'background-position-x';
	
						for (var i = 0; i < frames; i++) {
							var rule = (step * (i + 1)) + '% { ' + property + ': ' + (-data.frameWidth * (i + (data.frameStart || 0))) + 'px}';						
							var appender = keyFrameAnimation.insertRule || keyFrameAnimation.appendRule;
							appender.call(keyFrameAnimation, rule);
						}
						keyFrameAnimation.iterationCount = data.iterationCount;
						keyFrameAnimation.frameToStop = data.frameToStop;
	
						keyframes[data.id] = keyFrameAnimation;
					}
				},
				start: function(element, animationId, msperframe) {
					var style = element.style;
	
					style[vendor.AnimationName] = 'none';
					setTimeout(function() {
						var keyframe = keyframes[animationId];
	
						if (style[vendor.AnimationFillMode] === 'forwards') {
							Sprite.stop(element);
							return;
						}
						element.addEventListener(vendor + 'AnimationEnd', function() {
							var css;
							if (keyframe.frameToStop) {
								//TODO: now only last cssRule is taken
								var styles = keyframe.cssRules[keyframe.cssRules.length - 1].style;
								css = {};
								for (var i = 0; i < styles.length; i++) {
									css[styles[i]] = styles[styles[i]];
								}
							}
							Sprite.stop(element, css);
						}, false);
	
						style[vendor.AnimationIterationCount] = keyframe.iterationCount || 1;
						style[vendor.AnimationDuration] = (keyframe.cssRules.length * msperframe) + 'ms';
						style[vendor.AnimationTimingFunction] = 'step-start';
						style[vendor.AnimationFillMode] = keyframe.frameToStop ? 'forwards' : 'none';
						style[vendor.AnimationName] = animationId;
	
					}, 0);
				},
				stop: function(element, css) {
					var style = element.style;
					style[vendor.AnimationFillMode] = 'none';
					style[vendor.AnimationName] = '';
					if (css != null) {
						$(element).css(css);
					}
				}
			};
	}());
	
	// end:source ../src/Sprite.js

	// source ../src/compo/animation.js
	
	(function(){
	
		var Compo = mask.Compo;
	
		// source helper.js
		
		function mask_toJSON(node) {
		
			if (node == null) {
				return null;
			}
		
			if (node instanceof Array) {
				if (node.length === 1) {
					return mask_toJSON(node[0]);
				}
		
				var	nodes = node,
					Type = mask_getType(nodes),
					json = new Type();
		
				for(var i = 0, x, length = nodes.length; i < length; i++){
					x = nodes[i];
		
					if (Type === Array) {
						json.push(mask_toJSON(x));
						continue;
					}
		
					if (Type === Object) {
						json[mask_getTagName(x)] = mask_toJSON(x.nodes);
					}
				}
		
				return json;
			}
		
			if (mask.Dom.TEXTNODE === node.type) {
				return node.content;
			}
		
			if (mask.Dom.FRAGMENT === node.type) {
				return mask_toJSON(node.nodes);
			}
		
			if (mask.Dom.NODE) {
		
				var result = {};
		
				result[mask_getTagName(node)] = mask_toJSON(node.nodes);
		
				return result;
			}
		
			return null;
		}
		
		function mask_getTagName(node) {
			var tagName = node.tagName;
		
			return tagName.charCodeAt(0) === 64 /* @ */ ? tagName.substring(1) : tagName;
		}
		
		function mask_getType(nodes) {
			var keys = {};
			for(var i = 0, x, length = nodes.length; i < length; i++){
				x = nodes[i];
				switch (x.type) {
					case mask.Dom.TEXTNODE:
					case mask.Dom.FRAGMENT:
						return Array;
					case mask.Dom.NODE:
						if (keys[x.tagName] === 1) {
							return Array;
						}
						keys[x.tagName] = 1;
						break;
				}
			}
			return Object;
		}
		
		// end:source helper.js
	
		var state_READY = 1,
			state_ANIMATE = 2
			;
	
		var AnimationCompo = mask.class.create({
			meta: {
				template: 'merge'
			},
			state: state_READY,
			repeat: 1,
			step: 1,
			delayTimer: null,
			slots: null,
			pipes: null,
			attr: null,
			render: function(model, ctx, container){
				var nodes = this.nodes;
				if (nodes == null) {
					console.warn('No Animation Model');
					return;
				}
	
				var slots = this.attr['x-slots'];
				if (slots != null) {
					slots = slots.split(';');
	
					this.slots = {};
	
					var imax = slots.length,
						i = -1;
					while(++i < imax){
						var x = slots[i].trim();
						this.slots[x] = this.startFromSlot;
					}
				}
	
				var pipes = this.attr['x-pipes'];
				if (pipes != null) {
					pipes = pipes.split(';');
	
					this.pipes = {};
	
					var imax = pipes.length,
						i = -1;
					while(++i < imax){
						var x = pipes[i].trim();
						var dot = x.indexOf('.');
						if (dot === -1) {
							console.error('Animation - pipeName.slotName : dot not found');
							continue;
						}
						var name = x.substring(0, dot);
						(this.pipes[name] || (this.pipes[name] = {}))[x.substring(++dot)] = this.startFromPipe;
					}
	
					Compo.pipe.addController(this);
				}
	
				var imax = nodes.length,
					i = -1,
					startWasOverriden = false;
				while(++i < imax) {
					var node = nodes[i];
					if (node.tagName === 'function') {
						if (node.compile == null) {
							console.error('Please update MaskJS to compile fns inside Animation compo');
							break;
						}
						var fn = node.compile(null, this);
						this[node.name] = fn;
						if (node.name === 'start') {
							startWasOverriden = true;
						}
					}
				}
	
				if (startWasOverriden === false) {
					this.model = new Model(mask_toJSON(nodes));
				}
				this.container = container;
	
				if (this.attr['x-repeat']) {
					this.repeat = this.attr['x-repeat'] << 0 || Infinity;
				}
				if (this.attr['x-autostart']) {
					this.slots = this.slots || {};
					this.slots.domInsert = this.start.bind(this);
				}
			},
			startFromSlot: function(sender, element){
				var el = element instanceof Node ? element : null;
				this.start(null, el);
			},
			startFromPipe: function(element){
				var el = element instanceof Node ? element : null;
				this.start(null, el);
			},
			start: function(callback, element){
				if (this.delayTimer) {
					clearTimeout(this.delayTimer);
				}
	
				var delay = this.attr['x-delay'];
				if (delay != null) {
					this.delayTimer = setTimeout(this._start.bind(this, callback, element), delay << 0);
					return this;
				}
				this._start(callback, element);
				return this;
			},
			_start: function(callback, element){
				if (this.state === state_ANIMATE)
					this.stop();
	
				this.element = element || this.container;
				this.state = state_ANIMATE;
				this.callback = callback;
	
				this.step = 1;
				this.model.start(this.element, fn_proxy(this, this.nextStep));
			},
	
			stop: function(){
				// Not Completely Implemented
	
				if (this.callback)
					this.callback(this);
	
				this.model.stop();
				this.element = null;
				this.callback = null;
				this.state = state_READY;
	
			},
			nextStep: function(){
				if (++this.step > this.repeat)
					return this.stop();
	
				this.model.start(this.element, fn_proxy(this, this.nextStep));
			},
	
			dispose: function(){
				if (this.state !== state_READY) {
					this.model.onComplete = null;
					this.model.stop();
					this.element = null;
					this.callback = null;
				}
			}
		});
	
		mask.registerHandler(':animation', AnimationCompo);
		mask.registerHandler('Animation', AnimationCompo);
	
		Compo.prototype.animate = function(id, callback, element /*?*/){
			var animation = this.find('#' + id);
			if (animation == null) {
				console.warn('Animation is not found', id);
				callback && callback();
				return;
			}
	
			return animation.start(callback, element);
		};
	
	}());
	
	// end:source ../src/compo/animation.js
	// source ../src/compo/sprite.js
	(function(){
	
		function SpriteHandler() {}
	
		/**
		 *	id
		 *	frameWidth / frame width (same height)
		 *	frames / frame count
		 *	frameStart?
		 *	property? / background-position-x
		 */
		mask.registerHandler(':animation:sprite', SpriteHandler);
	
		SpriteHandler.prototype = {
			constructor: SpriteHandler,
			render: function(model, cntx, element){
	
				var attr = this.attr,
					src = attr.src,
					id = attr.id,
					frames = attr.frames,
	
					property = attr.property,
					width = attr.frameWidth,
					height = attr.frameHeight,
	
					iterationCount = attr.iterationCount,
					msperframe = attr.msperframe,
					delay = attr.delay;
	
	
	
				var style = (element.getAttribute('style') || '') //
				+';background: url(' //
				+ src + ') 0 0 no-repeat; width:' //
				+ width + 'px; height:' //
				+ height + 'px;'
	
				element.setAttribute('style', style);
	
				Sprite.create({
					id: id,
					frameWidth: width,
					frames: frames,
					property: property,
					iterationCount: iterationCount,
					delay: delay
				});
	
				if (attr.autostart) {
					Sprite.start(element, id, msperframe);
				}
			}
		}
	
	}());
	
	// end:source ../src/compo/sprite.js
	// source ../src/export.js
	
	return {
		animate: function(element, model, onend){
			new Model(model).start(element, onend);
		},
		sprite: Sprite
	};
	
	// end:source ../src/export.js


}));

