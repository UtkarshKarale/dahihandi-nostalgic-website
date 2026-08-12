// Minimal, dependency-free ID3v2 (2.2 / 2.3 / 2.4) tag reader.
// Pulls out just what the player needs: title, artist, album, cover art.
// Runs entirely in the browser against the raw mp3 bytes — no server, no npm package.

function readSynchsafeInt(bytes, offset) {
  return (
    ((bytes[offset] & 0x7f) << 21) |
    ((bytes[offset + 1] & 0x7f) << 14) |
    ((bytes[offset + 2] & 0x7f) << 7) |
    (bytes[offset + 3] & 0x7f)
  );
}

function readUint32BE(bytes, offset) {
  return (bytes[offset] << 24) | (bytes[offset + 1] << 16) | (bytes[offset + 2] << 8) | bytes[offset + 3];
}

function decodeText(bytes) {
  if (!bytes.length) return "";
  const encodingByte = bytes[0];
  const body = bytes.subarray(1);

  let text;
  if (encodingByte === 1 || encodingByte === 2) {
    // UTF-16 (with or without BOM)
    let start = 0;
    let littleEndian = encodingByte === 1;
    if (body.length >= 2 && body[0] === 0xff && body[1] === 0xfe) {
      littleEndian = true;
      start = 2;
    } else if (body.length >= 2 && body[0] === 0xfe && body[1] === 0xff) {
      littleEndian = false;
      start = 2;
    }
    const codeUnits = [];
    for (let i = start; i + 1 < body.length; i += 2) {
      const unit = littleEndian ? body[i] | (body[i + 1] << 8) : (body[i] << 8) | body[i + 1];
      if (unit === 0) break;
      codeUnits.push(unit);
    }
    text = String.fromCharCode(...codeUnits);
  } else if (encodingByte === 3) {
    // UTF-8
    let end = body.length;
    const nullIdx = body.indexOf(0);
    if (nullIdx !== -1) end = nullIdx;
    text = new TextDecoder("utf-8").decode(body.subarray(0, end));
  } else {
    // ISO-8859-1 / Latin-1
    let end = body.length;
    const nullIdx = body.indexOf(0);
    if (nullIdx !== -1) end = nullIdx;
    text = new TextDecoder("iso-8859-1").decode(body.subarray(0, end));
  }
  return text.trim();
}

function readNullTerminatedLatin1(bytes, offset) {
  let end = offset;
  while (end < bytes.length && bytes[end] !== 0) end++;
  return {
    text: new TextDecoder("iso-8859-1").decode(bytes.subarray(offset, end)),
    next: end + 1,
  };
}

function parseApicFrame(frameBody) {
  if (!frameBody.length) return null;
  const encoding = frameBody[0];
  const { text: mime, next: afterMime } = readNullTerminatedLatin1(frameBody, 1);
  const pictureType = frameBody[afterMime];
  let descEnd = afterMime + 1;

  if (encoding === 1 || encoding === 2) {
    // UTF-16 description: find double-zero terminator
    while (descEnd + 1 < frameBody.length && !(frameBody[descEnd] === 0 && frameBody[descEnd + 1] === 0)) {
      descEnd += 2;
    }
    descEnd += 2;
  } else {
    while (descEnd < frameBody.length && frameBody[descEnd] !== 0) descEnd++;
    descEnd += 1;
  }

  const imageBytes = frameBody.subarray(descEnd);
  if (!imageBytes.length) return null;
  return { mime: mime || "image/jpeg", bytes: imageBytes, pictureType };
}

function bytesToDataUrl(bytes, mime) {
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return `data:${mime};base64,${btoa(binary)}`;
}

/**
 * Parse ID3v2 tags out of an mp3 ArrayBuffer.
 * Returns { title, artist, album, year, picture } — any field may be null/empty if absent.
 */
export function parseId3(arrayBuffer) {
  const bytes = new Uint8Array(arrayBuffer);
  const result = { title: "", artist: "", album: "", year: "", picture: null };

  if (bytes.length < 10 || bytes[0] !== 0x49 || bytes[1] !== 0x44 || bytes[2] !== 0x33) {
    // No "ID3" header present.
    return result;
  }

  const majorVersion = bytes[3];
  const tagSize = readSynchsafeInt(bytes, 6);
  let offset = 10;
  const tagEnd = Math.min(10 + tagSize, bytes.length);

  const frameIdMap = {
    TIT2: "title",
    TT2: "title", // v2.2 short frame ids
    TPE1: "artist",
    TP1: "artist",
    TALB: "album",
    TAL: "album",
    TYER: "year",
    TDRC: "year",
    TYE: "year",
  };

  while (offset < tagEnd - 10) {
    let frameId, frameSize;

    if (majorVersion === 2) {
      // v2.2 uses 3-char frame IDs and 3-byte sizes
      frameId = new TextDecoder("ascii").decode(bytes.subarray(offset, offset + 3));
      frameSize = (bytes[offset + 3] << 16) | (bytes[offset + 4] << 8) | bytes[offset + 5];
      offset += 6;
    } else {
      frameId = new TextDecoder("ascii").decode(bytes.subarray(offset, offset + 4));
      frameSize = majorVersion >= 4 ? readSynchsafeInt(bytes, offset + 4) : readUint32BE(bytes, offset + 4);
      offset += 10;
    }

    if (!frameId || frameId.charCodeAt(0) === 0 || frameSize <= 0 || offset + frameSize > bytes.length) break;

    const frameBody = bytes.subarray(offset, offset + frameSize);

    if (frameIdMap[frameId]) {
      const key = frameIdMap[frameId];
      if (!result[key]) result[key] = decodeText(frameBody);
    } else if (frameId === "APIC" || frameId === "PIC") {
      if (!result.picture) {
        const pic = parseApicFrame(frameBody);
        if (pic) {
          result.picture = bytesToDataUrl(pic.bytes, pic.mime);
        }
      }
    }

    offset += frameSize;
  }

  return result;
}
