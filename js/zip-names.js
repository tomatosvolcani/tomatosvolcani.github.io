// js/zip-names.js
// שמות תיקיות וקבצים בתוך ZIP, באורך ש-Windows מסוגל לפתוח.
//
// סייר הקבצים של Windows פוסל את כל הארכיון ("The Compressed (zipped) Folder is invalid")
// אם הנתיב של רשומה אחת בו מגיע ל-260 בתים ב-UTF-8. אות עברית היא 2 בתים, ולכן
// האורך נמדד בבתים ולא בתווים.

const MAX_ENTRY_PATH_BYTES = 250;
// משאיר מקום ל-"attachments/", לתת-התיקייה בעברית ולשם הקובץ.
const MAX_FOLDER_BYTES = 110;

const encoder = new TextEncoder();

function byteLength(text) {
    return encoder.encode(text).length;
}

function truncateToBytes(text, maxBytes) {
    let result = '';
    let used = 0;
    for (const char of text) {
        used += byteLength(char);
        if (used > maxBytes) break;
        result += char;
    }
    return result;
}

/** שם תיקייה לניסוי: ללא תווים אסורים, וקצר מספיק לנתיב תקין ב-Windows. */
export function zipFolderName(name) {
    const clean = String(name || '').replace(/[\\/:*?"<>|]/g, '_').replace(/\s+/g, '_');
    if (byteLength(clean) <= MAX_FOLDER_BYTES) return clean;
    return truncateToBytes(clean, MAX_FOLDER_BYTES).replace(/[_.\-]+$/, '');
}

/**
 * מקצר שם קובץ רק אם הנתיב המלא שלו ארוך מדי, ושומר על הסיומת.
 * @param {string[]} parentParts - התיקיות שמעל הקובץ, מהשורש
 * @param {string} fileName
 * @param {(name: string) => boolean} isTaken - האם השם המקוצר כבר קיים בתיקייה
 */
export function zipFileName(parentParts, fileName, isTaken) {
    const room = MAX_ENTRY_PATH_BYTES - byteLength(parentParts.join('/') + '/');
    if (byteLength(fileName) <= room) return fileName;

    const ext = (fileName.match(/\.[^.]{1,10}$/) || [''])[0];
    const base = fileName.slice(0, fileName.length - ext.length);
    for (let counter = 1; ; counter++) {
        const suffix = (counter > 1 ? `_${counter}` : '') + ext;
        const candidate = truncateToBytes(base, room - byteLength(suffix)) + suffix;
        if (!isTaken(candidate)) return candidate;
    }
}
