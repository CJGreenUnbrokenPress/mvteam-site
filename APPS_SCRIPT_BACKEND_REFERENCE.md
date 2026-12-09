# MV Blue Devils (`mvteam.win`) — Google Apps Script Backend Reference

This file is a standalone reference (not imported by the React bundle) so Coach Green can upgrade the existing Google Apps Script Web App in one copy-paste.

---

## 1. Required Script Properties

In Google Apps Script (**Project Settings → Script Properties**), add:

| Property Key | Example Value | Purpose |
| --- | --- | --- |
| `COACH_PIN` | `1050` | Required for all `POST` actions (`set_announcement`, `set_game_score`, `set_game1_date`, `upload_photo`). |
| `FAMILY_PIN` | `2027` | Required for `GET ?action=family_photos&familyPin=...` to reveal family-tier photos. |
| `DRIVE_FOLDER_ID` | `1AbCdEfGhIjKlMnOpQrStUvWxYz` | Google Drive folder where uploaded practice photos are saved. |
| `SHARED_FOLDER_URL` | `https://drive.google.com/drive/folders/...` | Optional link displayed on the **Open Shared Practice Photos Folder** button. |

> **CORS Note:** The frontend sends all `POST` requests with `Content-Type: text/plain;charset=utf-8` and `JSON.stringify(payload)` so browsers skip CORS preflight `OPTIONS` requests cleanly inside both `mvteam.win` and Google Sites `<iframe>` embeds.

---

## 2. Exact `doGet` & `doPost` JSON Payloads

### `GET ?action=public_state`
Returns the current public program state (hydrated on load and cached in `localStorage`):

```json
{
  "ok": true,
  "state": {
    "announcement": {
      "id": "ann-1736021100000",
      "textEn": "Gym doors open at 4:15 PM for Opening Night!",
      "textEs": "¡Las puertas del gimnasio abren a las 4:15 PM!",
      "tone": "important",
      "expiresIso": "2027-01-05",
      "updatedAt": "2027-01-05T18:00:00.000Z"
    },
    "game1Date": "2027-01-05",
    "game1Confirmed": false,
    "scores": {
      "g1": { "mvScore": 42, "oppScore": 31 }
    },
    "publicPhotos": [
      {
        "id": "photo-1736021200000",
        "driveFileId": "1AbCdEfGhIjKlMnOpQrStUvWxYz",
        "caption": "5-Out spacing drill — Blue vs. Red Squad",
        "captionEs": "Práctica de espaciado — Azul vs. Rojo",
        "dateIso": "2027-01-05",
        "visibility": "public"
      }
    ],
    "sharedDriveFolderUrl": "https://drive.google.com/drive/folders/...",
    "updatedAt": "2027-01-05T18:05:00.000Z"
  }
}
```

### `GET ?action=family_photos&familyPin=2027`
Validates `familyPin` against `FAMILY_PIN` and returns family-tier photos:

```json
{
  "ok": true,
  "photos": [
    {
      "id": "photo-1736021300000",
      "driveFileId": "1ZyXwVuTsRqPoNmLkJiHgFeDcBa",
      "caption": "Opening Night team huddle",
      "captionEs": "Reunión del equipo en la Noche Inaugural",
      "dateIso": "2027-01-05",
      "visibility": "family"
    }
  ],
  "sharedDriveFolderUrl": "https://drive.google.com/drive/folders/..."
}
```

### `POST` — `action: "set_announcement"`
```json
{
  "action": "set_announcement",
  "coachPin": "1050",
  "announcement": {
    "id": "ann-1736021100000",
    "textEn": "Practice ends at 3:55 PM — prompt 4:00 PM pick-up!",
    "textEs": "La práctica termina 3:55 PM — ¡recogida puntual 4:00 PM!",
    "tone": "info",
    "expiresIso": "2027-01-06"
  }
}
```
*(Send `"announcement": null` to clear the live alert.)*

### `POST` — `action: "set_game1_date"`
```json
{
  "action": "set_game1_date",
  "coachPin": "1050",
  "game1Date": "2027-01-07",
  "game1Confirmed": true
}
```

### `POST` — `action: "set_game_score"`
```json
{
  "action": "set_game_score",
  "coachPin": "1050",
  "gameId": "g1",
  "mvScore": 42,
  "oppScore": 31
}
```
*(Send `"mvScore": null, "oppScore": null` to clear a game's score.)*

### `POST` — `action: "upload_photo"`
Supports either a base64 JPEG compressed client-side (`imageBase64` + `mimeType`) OR an existing Drive file ID (`driveFileId`):

```json
{
  "action": "upload_photo",
  "coachPin": "1050",
  "caption": "Blue Devils warm-up lines",
  "captionEs": "Calentamiento de los Blue Devils",
  "dateIso": "2027-01-05",
  "visibility": "public",
  "imageBase64": "/9j/4AAQSkZJRgABAQAAAQABAAD...",
  "mimeType": "image/jpeg"
}
```

Response:
```json
{
  "ok": true,
  "driveFileId": "1AbCdEfGhIjKlMnOpQrStUvWxYz",
  "photo": {
    "id": "photo-1736021500000",
    "driveFileId": "1AbCdEfGhIjKlMnOpQrStUvWxYz",
    "caption": "Blue Devils warm-up lines",
    "captionEs": "Calentamiento de los Blue Devils",
    "dateIso": "2027-01-05",
    "visibility": "public"
  }
}
```

---

## 3. Copy-Paste Google Apps Script (`Code.gs`)

Deploy as **Web App → Execute as: Me → Who has access: Anyone**.

```javascript
const STATE_KEY = 'MV_PUBLIC_STATE_JSON';
const FAMILY_PHOTOS_KEY = 'MV_FAMILY_PHOTOS_JSON';

function jsonOut(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function getProps() {
  return PropertiesService.getScriptProperties();
}

function readPublicState() {
  const props = getProps();
  const raw = props.getProperty(STATE_KEY);
  const sharedUrl = props.getProperty('SHARED_FOLDER_URL') || '';
  const defaults = {
    announcement: null,
    game1Date: '2027-01-05',
    game1Confirmed: false,
    scores: {},
    publicPhotos: [],
    sharedDriveFolderUrl: sharedUrl,
    updatedAt: new Date().toISOString(),
  };
  if (!raw) return defaults;
  try {
    const parsed = JSON.parse(raw);
    return Object.assign({}, defaults, parsed, {
      sharedDriveFolderUrl: parsed.sharedDriveFolderUrl || sharedUrl,
    });
  } catch (err) {
    return defaults;
  }
}

function writePublicState(state) {
  state.updatedAt = new Date().toISOString();
  getProps().setProperty(STATE_KEY, JSON.stringify(state));
  return state;
}

function readFamilyPhotos() {
  const raw = getProps().getProperty(FAMILY_PHOTOS_KEY);
  if (!raw) return [];
  try {
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr : [];
  } catch (err) {
    return [];
  }
}

function writeFamilyPhotos(photos) {
  getProps().setProperty(FAMILY_PHOTOS_KEY, JSON.stringify(photos));
}

function doGet(e) {
  const action = (e && e.parameter && e.parameter.action) || 'public_state';

  if (action === 'public_state') {
    return jsonOut({ ok: true, state: readPublicState() });
  }

  if (action === 'family_photos') {
    const expectedPin = getProps().getProperty('FAMILY_PIN') || '';
    const suppliedPin = (e && e.parameter && e.parameter.familyPin) || '';
    if (!expectedPin || String(suppliedPin).trim() !== String(expectedPin).trim()) {
      return jsonOut({ ok: false, error: 'Incorrect Family PIN.' });
    }
    return jsonOut({
      ok: true,
      photos: readFamilyPhotos(),
      sharedDriveFolderUrl: getProps().getProperty('SHARED_FOLDER_URL') || '',
    });
  }

  return jsonOut({ ok: false, error: 'Unknown GET action.' });
}

function doPost(e) {
  let payload;
  try {
    payload = JSON.parse((e && e.postData && e.postData.contents) || '{}');
  } catch (err) {
    return jsonOut({ ok: false, error: 'Invalid JSON payload.' });
  }

  const expectedCoachPin = getProps().getProperty('COACH_PIN') || '';
  if (!expectedCoachPin || String(payload.coachPin || '').trim() !== String(expectedCoachPin).trim()) {
    return jsonOut({ ok: false, error: 'Invalid Coach PIN.' });
  }

  const action = payload.action;
  const state = readPublicState();

  if (action === 'set_announcement') {
    state.announcement = payload.announcement || null;
    writePublicState(state);
    return jsonOut({ ok: true, state: state });
  }

  if (action === 'set_game1_date') {
    state.game1Date = payload.game1Date === '2027-01-07' ? '2027-01-07' : '2027-01-05';
    state.game1Confirmed = Boolean(payload.game1Confirmed);
    writePublicState(state);
    return jsonOut({ ok: true, state: state });
  }

  if (action === 'set_game_score') {
    const gameId = String(payload.gameId || '').trim();
    if (!gameId) return jsonOut({ ok: false, error: 'Missing gameId.' });
    state.scores = state.scores || {};
    if (payload.mvScore === null || payload.oppScore === null) {
      delete state.scores[gameId];
    } else {
      state.scores[gameId] = {
        mvScore: Number(payload.mvScore),
        oppScore: Number(payload.oppScore),
      };
    }
    writePublicState(state);
    return jsonOut({ ok: true, state: state });
  }

  if (action === 'upload_photo') {
    let driveFileId = String(payload.driveFileId || '').trim();

    if (!driveFileId && payload.imageBase64) {
      const folderId = getProps().getProperty('DRIVE_FOLDER_ID');
      if (!folderId) {
        return jsonOut({ ok: false, error: 'DRIVE_FOLDER_ID Script Property is not set.' });
      }
      const bytes = Utilities.base64Decode(payload.imageBase64);
      const mimeType = payload.mimeType || 'image/jpeg';
      const filename = 'mv-highlight-' + Date.now() + '.jpg';
      const blob = Utilities.newBlob(bytes, mimeType, filename);
      const folder = DriveApp.getFolderById(folderId);
      const file = folder.createFile(blob);
      // Allow thumbnail rendering on mvteam.win and school iPads without sign-in prompts
      file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      driveFileId = file.getId();
    }

    if (!driveFileId) {
      return jsonOut({ ok: false, error: 'Missing imageBase64 or driveFileId.' });
    }

    const photo = {
      id: 'photo-' + Date.now(),
      driveFileId: driveFileId,
      caption: String(payload.caption || 'Practice Highlight'),
      captionEs: payload.captionEs ? String(payload.captionEs) : undefined,
      dateIso: String(payload.dateIso || new Date().toISOString().slice(0, 10)),
      visibility: payload.visibility === 'family' ? 'family' : 'public',
    };

    if (photo.visibility === 'family') {
      const fam = readFamilyPhotos();
      fam.unshift(photo);
      writeFamilyPhotos(fam.slice(0, 60));
    } else {
      state.publicPhotos = Array.isArray(state.publicPhotos) ? state.publicPhotos : [];
      state.publicPhotos.unshift(photo);
      state.publicPhotos = state.publicPhotos.slice(0, 40);
      writePublicState(state);
    }

    return jsonOut({ ok: true, driveFileId: driveFileId, photo: photo });
  }

  return jsonOut({ ok: false, error: 'Unknown POST action.' });
}
```
