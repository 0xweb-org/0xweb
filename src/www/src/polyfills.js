if (Object.assign == null) {
    Object.assign = function (a, b) {
        for (let key in b) {
            a[key] = b[key];
        }
    }
}
if (String.prototype.includes == null) {
    String.prototype.includes = function (x) {
        return this.indexOf(x) > -1;
    }
}