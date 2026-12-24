/** `bun --preload`: the sync server lives at the same fixed instant as the captured app. */
import { NOW } from "../app";

const RealDate = Date;
const fixed = NOW.getTime();

globalThis.Date = new Proxy(RealDate, {
	construct: (target, args) =>
		args.length ? Reflect.construct(target, args) : new RealDate(fixed),
	apply: () => new RealDate(fixed).toString(),
	get: (target, key) => (key === "now" ? () => fixed : Reflect.get(target, key)),
});
