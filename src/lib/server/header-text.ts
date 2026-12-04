/**
 * Text carried in an HTTP header value.
 *
 * Node hands header bytes to the app decoded as Latin-1, one character per
 * byte, while clients such as curl send the value as UTF-8. A display name
 * containing "·" (bytes C2 B7) therefore arrives as "Â·". This reads the
 * characters back as bytes and decodes them as UTF-8.
 *
 * The value is returned unchanged when it is plain ASCII, when it holds a
 * character above U+00FF (so it is not a byte string), or when its bytes are
 * not valid UTF-8 (a client that really sent Latin-1).
 */
export function headerText(value: string | null | undefined): string | null {
	if (value == null) return null;
	if (/^[\x00-\x7f]*$/.test(value)) return value;
	for (let i = 0; i < value.length; i++) {
		if (value.charCodeAt(i) > 0xff) return value;
	}
	try {
		return new TextDecoder('utf-8', { fatal: true }).decode(Buffer.from(value, 'latin1'));
	} catch {
		return value;
	}
}
