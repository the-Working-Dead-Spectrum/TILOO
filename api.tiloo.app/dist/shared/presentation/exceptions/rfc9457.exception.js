export class Rfc9457Exception extends Error {
    type;
    title;
    status;
    detail;
    code;
    traceId;
    constructor({ type, title, status, detail, code, traceId, }) {
        super(detail);
        this.type = type;
        this.title = title;
        this.status = status;
        this.detail = detail;
        this.code = code;
        this.traceId = traceId;
    }
}
//# sourceMappingURL=rfc9457.exception.js.map