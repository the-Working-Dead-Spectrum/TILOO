export class Rfc9457Exception extends Error {
  readonly type: string;
  readonly title: string;
  readonly status: number;
  readonly detail: string;
  readonly code: string;
  readonly traceId?: string;

  constructor({
    type,
    title,
    status,
    detail,
    code,
    traceId,
  }: {
    type: string;
    title: string;
    status: number;
    detail: string;
    code: string;
    traceId?: string;
  }) {
    super(detail);
    this.type = type;
    this.title = title;
    this.status = status;
    this.detail = detail;
    this.code = code;
    this.traceId = traceId;
  }
}
