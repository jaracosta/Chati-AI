const CHAT_RECENT_LIMIT = 50;
const MEMORY_BATCH_THRESHOLD = 10;
const MEMORY_MAX_BATCH_MESSAGES = 80;
const MAX_ATTACHMENT_FILE_SIZE = 5 * 1024 * 1024;
const MAX_AUDIO_FILE_SIZE = 15 * 1024 * 1024;
const MAX_VIDEO_FILE_SIZE = 25 * 1024 * 1024;
const MAX_ATTACHMENT_DIMENSION = 1280;
const MAX_AUDIO_DURATION = 60;
const MAX_VIDEO_DURATION = 30;
const VIDEO_FRAME_COUNT = 6;
// Media sent inside the request when the upload to Storage fails
// (the server accepts requests up to 8 MB).
const MAX_INLINE_MEDIA_BYTES = 4 * 1024 * 1024;
const MESSAGE_GROUP_WINDOW_MS = 5 * 60 * 1000;
const MEDIA_DB_NAME = "chatiMediaDB";
const MEDIA_DB_VERSION = 2;
const MEDIA_DB_STORE = "media";
const APP_DATA_DB_STORE = "appData";

const $ = (id) => document.getElementById(id);

const homeView = $("homeView");
const createView = $("createView");
const groupCreateView = $("groupCreateView");
const chatView = $("chatView");
const chatBackground = $("chatBackground");

const createBtn = $("createBtn");
const mainCreateBtn = $("mainCreateBtn");
const homeCreateGroupBtn = $("homeCreateGroupBtn");

const createChoiceModal = $("createChoiceModal");
const createChoiceOverlay = $("createChoiceOverlay");
const closeCreateChoiceBtn = $("closeCreateChoiceBtn");
const chooseCharacterBtn = $("chooseCharacterBtn");
const chooseGroupBtn = $("chooseGroupBtn");
const chooseGroupHint = $("chooseGroupHint");
const chatsBtn = $("chatsBtn");
const backBtn = $("backBtn");
const settingsBtn = $("settingsBtn");

const mobileSidebarBtn = $("mobileSidebarBtn");
const sidebarMobileOverlay = $("sidebarMobileOverlay");

const settingsModal = $("settingsModal");
const settingsOverlay = $("settingsOverlay");
const closeSettingsBtn = $("closeSettingsBtn");
const settingsDoneBtn = $("settingsDoneBtn");
const settingsEditCurrentBtn = $("settingsEditCurrentBtn");
const settingsEditCurrentLabel = $("settingsEditCurrentLabel");
const roleplayLevelStatus = $("roleplayLevelStatus");
const roleplayLevelButtons =
  [
    ...document.querySelectorAll(
      "[data-roleplay-level]"
    )
  ];

const backupDataStatus = $("backupDataStatus");
const backupIncludeMedia = $("backupIncludeMedia");
const exportBackupBtn = $("exportBackupBtn");
const restoreBackupBtn = $("restoreBackupBtn");
const backupFileInput = $("backupFileInput");
const backupStatusMessage = $("backupStatusMessage");
const installAppStatus = $("installAppStatus");
const installAppTitle = $("installAppTitle");
const installAppMessage = $("installAppMessage");
const installAppBtn = $("installAppBtn");
const installAppBtnLabel = $("installAppBtnLabel");
const installAppHint = $("installAppHint");
const installAppHintText = $("installAppHintText");
const installNudge = $("installNudge");
const installNudgeBtn = $("installNudgeBtn");
const installNudgeCloseBtn = $("installNudgeCloseBtn");

const sidebar = $("sidebar");
const sidebarBrandBtn = $("sidebarBrandBtn");
const sidebarCollapseBtn = $("sidebarCollapseBtn");
const sidebarSearch = $("sidebarSearch");
const sidebarSearchInput = $("sidebarSearchInput");
const sidebarSearchClear = $("sidebarSearchClear");
const sidebarPrivateIndicator = $("sidebarPrivateIndicator");
const sidebarPrivateTitle = $("sidebarPrivateTitle");
const sidebarPrivateSubtitle = $("sidebarPrivateSubtitle");
const chatHistoryCount = $("chatHistoryCount");

const characterForm = $("characterForm");
const characterFormTitle = $("characterFormTitle");
const characterFormSubtitle = $("characterFormSubtitle");
const saveCharacterBtn = $("saveCharacterBtn");
const cancelCharacterBtn = $("cancelCharacterBtn");

const characterName = $("characterName");
const characterImage = $("characterImage");
const characterPronouns = $("characterPronouns");
const characterBio = $("characterBio");
const characterPersonality = $("characterPersonality");
const characterFlaws = $("characterFlaws");
const characterScenario = $("characterScenario");
const characterInstructions = $("characterInstructions");
const characterReplyLength = $("characterReplyLength");
const characterBackground = $("characterBackground");
const characterPhysicalAppearance = $("characterPhysicalAppearance");
const characterDefaultOutfit = $("characterDefaultOutfit");
const characterStartingOutfit = $("characterStartingOutfit");
const characterAccessories = $("characterAccessories");
const characterMaintainVisualContinuity = $("characterMaintainVisualContinuity");

const characterAvatarPreview = $("characterAvatarPreview");
const characterAvatarPlaceholder = $("characterAvatarPlaceholder");
const backgroundPreview = $("backgroundPreview");
const pronounPicker = $("pronounPicker");

const chooseCharacterImageBtn = $("chooseCharacterImageBtn");
const removeCharacterImageBtn = $("removeCharacterImageBtn");
const characterImageFile = $("characterImageFile");
const chooseCharacterBackgroundBtn = $("chooseCharacterBackgroundBtn");
const removeCharacterBackgroundBtn = $("removeCharacterBackgroundBtn");
const characterBackgroundFile = $("characterBackgroundFile");

const exampleMessagesList = $("exampleMessagesList");
const addExampleBtn = $("addExampleBtn");

const characterHasPowers = $("characterHasPowers");
const powersFields = $("powersFields");

const groupForm = $("groupForm");
const groupFormTitle = $("groupFormTitle");
const groupFormSubtitle = $("groupFormSubtitle");
const groupBackBtn = $("groupBackBtn");
const cancelGroupBtn = $("cancelGroupBtn");
const saveGroupBtn = $("saveGroupBtn");
const groupName = $("groupName");
const groupBackground = $("groupBackground");
const groupBackgroundPreview = $("groupBackgroundPreview");
const chooseGroupBackgroundBtn = $("chooseGroupBackgroundBtn");
const removeGroupBackgroundBtn = $("removeGroupBackgroundBtn");
const groupBackgroundFile = $("groupBackgroundFile");
const groupMembersGrid = $("groupMembersGrid");
const groupMemberCount = $("groupMemberCount");
const characterPowerSystem = $("characterPowerSystem");
const characterCombatStyle = $("characterCombatStyle");
const characterAbilities = $("characterAbilities");
const characterPowerLimits = $("characterPowerLimits");

const charactersGrid = $("charactersGrid");
const groupsSection = $("groupsSection");
const groupsGrid = $("groupsGrid");
const emptyState = $("emptyState");
const emptyStateTitle = $("emptyStateTitle");
const emptyStateText = $("emptyStateText");
const chatHistoryList = $("chatHistoryList");

const chatBackBtn = $("chatBackBtn");
const chatCharacterImage = $("chatCharacterImage");
const chatGroupAvatar = $("chatGroupAvatar");
const chatCharacterName = $("chatCharacterName");
const chatCharacterDescription = $("chatCharacterDescription");

const currentChatTitle = $("currentChatTitle");
const messages = $("messages");

const chatForm = $("chatForm");
const messageInput = $("messageInput");
const sendBtn = $("sendBtn");
const newChatBtn = $("newChatBtn");
const newChatMenuWrapper = $("newChatMenuWrapper");
const newChatMenu = $("newChatMenu");
const newNormalChatBtn = $("newNormalChatBtn");
const newPrivateChatBtn = $("newPrivateChatBtn");
const privateChatOptionTitle = $("privateChatOptionTitle");
const privateChatOptionSubtitle = $("privateChatOptionSubtitle");
const privateChatBadge = $("privateChatBadge");
const privateChatBadgeLabel = $("privateChatBadgeLabel");
const privateChatBadgeSubtitle = $("privateChatBadgeSubtitle");
const groupResponderBar = $("groupResponderBar");
const groupResponderOptions = $("groupResponderOptions");

const mediaMenuWrapper = $("mediaMenuWrapper");
const mediaMenuBtn = $("mediaMenuBtn");
const mediaAttachMenu = $("mediaAttachMenu");
const attachPhotoOption = $("attachPhotoOption");
const attachAudioOption = $("attachAudioOption");
const attachVideoOption = $("attachVideoOption");

const imageInput = $("imageInput");
const audioInput = $("audioInput");
const CHAT_REPLY_START_TIMEOUT_MS = 90000;
const videoInput = $("videoInput");

const attachmentPreview = $("attachmentPreview");
const attachmentPreviewImage = $("attachmentPreviewImage");
const attachmentPreviewAudio = $("attachmentPreviewAudio");
const attachmentPreviewVideo = $("attachmentPreviewVideo");
const attachmentPreviewIcon = $("attachmentPreviewIcon");
const attachmentPreviewTitle = $("attachmentPreviewTitle");
const attachmentPreviewSubtitle = $("attachmentPreviewSubtitle");
const attachmentNote = $("attachmentNote");
const removeAttachmentBtn = $("removeAttachmentBtn");

const chatMenuBtn = $("chatMenuBtn");
const chatMenu = $("chatMenu");

const renameChatBtn = $("renameChatBtn");
const editCharacterMenuBtn = $("editCharacterMenuBtn");
const clearChatBtn = $("clearChatBtn");
const deleteChatBtn = $("deleteChatBtn");
const deleteEntityBtn = $("deleteEntityBtn");
const deleteEntityLabel = $("deleteEntityLabel");

const memoryBtn = $("memoryBtn");
const memoryModal = $("memoryModal");
const memoryOverlay = $("memoryOverlay");
const closeMemoryBtn = $("closeMemoryBtn");

const memoryCharacterLabel = $("memoryCharacterLabel");
const memoryStatusText = $("memoryStatusText");
const memoryMessageCount = $("memoryMessageCount");
const memoryPinned = $("memoryPinned");
const memorySummary = $("memorySummary");
const memoryFacts = $("memoryFacts");
const memoryScene = $("memoryScene");
const memoryAppearance = $("memoryAppearance");
const memoryRelationship = $("memoryRelationship");
const memoryThreads = $("memoryThreads");
const memoryUpdatedAt = $("memoryUpdatedAt");

const messageContextMenu = $("messageContextMenu");
const ctxCopy = $("ctxCopy");
const ctxEdit = $("ctxEdit");
const ctxRewind = $("ctxRewind");
const ctxPin = $("ctxPin");
const ctxPinLabel = $("ctxPinLabel");
const ctxDelete = $("ctxDelete");


const SIDEBAR_COLLAPSED_KEY =
  "chatiSidebarCollapsed";

const ROLEPLAY_LEVEL_KEY =
  "chatiRoleplayLevel";

const ROLEPLAY_LEVEL_LABELS = {
  regular:
    "Regular",
  advanced:
    "Advanced",
  superAdvanced:
    "Super Advanced"
};

const CHATI_BACKUP_FORMAT =
  "chati-ai-backup";

const CHATI_BACKUP_VERSION =
  2;

const CHATI_BACKUP_APP_VERSION =
  "3.6.2";

const CHATI_STORAGE_PREFIX =
  "chati";

const MOBILE_LAYOUT_QUERY =
  "(max-width: 1024px)";

const MOBILE_POINTER_QUERY =
  "(hover: none) and (pointer: coarse)";

const MAX_LOCAL_IMAGE_FILE_SIZE =
  20 * 1024 * 1024;


const INSTALL_NUDGE_DISMISSED_KEY =
  "chatiInstallNudgeDismissedAt";

const INSTALL_NUDGE_COOLDOWN_MS =
  7 * 24 * 60 * 60 * 1000;

let deferredInstallPrompt = null;
let installPromptInProgress = false;

let roleplayLevel =
  loadRoleplayLevel();

let sidebarSearchQuery = "";


let characters = [];

const appDataCache =
  new Map();

let appDataFallbackToLocalStorage =
  false;

let appDataWriteQueue =
  Promise.resolve();


let currentCharacter = null;

let currentChatId = null;

let isSending = false;

let contextMessageId = null;

let editingCharacterId = null;
let editingGroupId = null;
let selectedGroupMemberIds = new Set();
let currentGroupResponderId = null;

let pendingAttachment = null;
let pendingPreviewObjectUrl = null;

/* Used only to animate the AI message that has just finished generating. */
let recentlyCompletedMessageId = null;

/* Used only to animate the newest user message without replaying old messages. */
let recentlyAddedMessageId = null;

/* Private Chat and Private Group Chat live only in this page's JavaScript memory. */
let temporaryPrivateChat = null;

/* Audio/video for private sessions never enters IndexedDB. */
const privateMediaStore = new Map();


const memoryUpdateLocks =
  new Set();


function normalizeRoleplayLevel(
  value
) {

  return [
    "regular",
    "advanced",
    "superAdvanced"
  ].includes(
    value
  )
    ? value
    : "advanced";

}


function loadRoleplayLevel() {

  try {

    return normalizeRoleplayLevel(
      localStorage.getItem(
        ROLEPLAY_LEVEL_KEY
      )
    );

  }

  catch {

    return "advanced";

  }

}


function saveRoleplayLevel(
  value
) {

  roleplayLevel =
    normalizeRoleplayLevel(
      value
    );


  try {

    localStorage.setItem(
      ROLEPLAY_LEVEL_KEY,
      roleplayLevel
    );

  }

  catch (
    error
  ) {

    console.warn(
      "Could not save roleplay level:",
      error
    );

  }


  renderRoleplayLevelSettings();

}


function renderRoleplayLevelSettings() {

  const normalized =
    normalizeRoleplayLevel(
      roleplayLevel
    );


  if (
    roleplayLevelStatus
  ) {

    roleplayLevelStatus.textContent =
      ROLEPLAY_LEVEL_LABELS[
        normalized
      ];

  }


  roleplayLevelButtons
    .forEach(
      button => {

        const selected =
          button.dataset
            .roleplayLevel ===
          normalized;


        button
          .classList
          .toggle(
            "is-selected",
            selected
          );


        button
          .setAttribute(
            "aria-checked",
            selected
              ? "true"
              : "false"
          );

      }
    );

}



function isAppDataStorageKey(
  key
) {

  return (
    key ===
      "chatiCharacters" ||
    key?.startsWith(
      "chatiChats_"
    )
  );

}


function getAppDataValue(
  key
) {

  if (
    appDataFallbackToLocalStorage
  ) {

    return localStorage.getItem(
      key
    );

  }


  return appDataCache.has(
    key
  )
    ? appDataCache.get(
        key
      )
    : null;

}


function getChatiAppDataSnapshot() {

  if (
    appDataFallbackToLocalStorage
  ) {

    const snapshot = {};


    for (
      let index = 0;
      index < localStorage.length;
      index += 1
    ) {

      const key =
        localStorage.key(
          index
        );


      if (
        isAppDataStorageKey(
          key
        )
      ) {

        snapshot[key] =
          localStorage.getItem(
            key
          );

      }

    }


    return snapshot;

  }


  return Object.fromEntries(
    appDataCache.entries()
  );

}


function queueAppDataWrite(
  task
) {

  if (
    appDataFallbackToLocalStorage
  ) {

    return;

  }


  appDataWriteQueue =
    appDataWriteQueue
      .then(
        task
      )
      .catch(
        error => {

          console.error(
            "Could not persist Chati-AI app data:",
            error
          );

        }
      );

}


function setAppDataValue(
  key,
  value
) {

  const stringValue =
    String(
      value ??
      ""
    );


  if (
    appDataFallbackToLocalStorage
  ) {

    localStorage.setItem(
      key,
      stringValue
    );

    return;

  }


  appDataCache.set(
    key,
    stringValue
  );


  queueAppDataWrite(

    async () => {

      const database =
        await openChatiDatabase();


      await new Promise(

        (
          resolve,
          reject
        ) => {

          const transaction =
            database.transaction(
              APP_DATA_DB_STORE,
              "readwrite"
            );


          transaction
            .objectStore(
              APP_DATA_DB_STORE
            )
            .put(
              stringValue,
              key
            );


          transaction.oncomplete =
            () => {

              database.close();
              resolve();

            };


          transaction.onerror =
            () => {

              database.close();
              reject(
                transaction.error ||
                new Error(
                  "Could not save app data."
                )
              );

            };

        }

      );

    }

  );

}


function removeAppDataValue(
  key
) {

  if (
    appDataFallbackToLocalStorage
  ) {

    localStorage.removeItem(
      key
    );

    return;

  }


  appDataCache.delete(
    key
  );


  queueAppDataWrite(

    async () => {

      const database =
        await openChatiDatabase();


      await new Promise(

        (
          resolve,
          reject
        ) => {

          const transaction =
            database.transaction(
              APP_DATA_DB_STORE,
              "readwrite"
            );


          transaction
            .objectStore(
              APP_DATA_DB_STORE
            )
            .delete(
              key
            );


          transaction.oncomplete =
            () => {

              database.close();
              resolve();

            };


          transaction.onerror =
            () => {

              database.close();
              reject(
                transaction.error ||
                new Error(
                  "Could not remove app data."
                )
              );

            };

        }

      );

    }

  );

}


async function flushAppDataWrites() {

  await appDataWriteQueue;

}


function openChatiDatabase() {

  return new Promise(

    (
      resolve,
      reject
    ) => {

      const request =
        indexedDB.open(
          MEDIA_DB_NAME,
          MEDIA_DB_VERSION
        );


      request.onupgradeneeded =
        () => {

          const database =
            request.result;


          if (
            !database
              .objectStoreNames
              .contains(
                MEDIA_DB_STORE
              )
          ) {

            database.createObjectStore(
              MEDIA_DB_STORE
            );

          }


          if (
            !database
              .objectStoreNames
              .contains(
                APP_DATA_DB_STORE
              )
          ) {

            database.createObjectStore(
              APP_DATA_DB_STORE
            );

          }

        };


      request.onsuccess =
        () =>
          resolve(
            request.result
          );


      request.onerror =
        () =>
          reject(
            request.error ||
            new Error(
              "Could not open Chati-AI storage."
            )
          );

    }

  );

}


async function loadAppDataCacheFromIndexedDB() {

  const database =
    await openChatiDatabase();


  const snapshot =
    await new Promise(

      (
        resolve,
        reject
      ) => {

        const result = {};


        const transaction =
          database.transaction(
            APP_DATA_DB_STORE,
            "readonly"
          );


        const request =
          transaction
            .objectStore(
              APP_DATA_DB_STORE
            )
            .openCursor();


        request.onsuccess =
          () => {

            const cursor =
              request.result;


            if (!cursor) {

              return;

            }


            result[
              String(
                cursor.key
              )
            ] =
              String(
                cursor.value ??
                ""
              );


            cursor.continue();

          };


        transaction.oncomplete =
          () =>
            resolve(
              result
            );


        transaction.onerror =
          () =>
            reject(
              transaction.error ||
              new Error(
                "Could not read Chati-AI app data."
              )
            );

      }

    );


  database.close();


  appDataCache.clear();


  Object.entries(
    snapshot
  )
    .forEach(
      (
        [
          key,
          value
        ]
      ) =>
        appDataCache.set(
          key,
          value
        )
    );

}


async function replaceAppDataSnapshot(
  snapshot
) {

  if (
    appDataFallbackToLocalStorage
  ) {

    const keys = [];


    for (
      let index = 0;
      index < localStorage.length;
      index += 1
    ) {

      const key =
        localStorage.key(
          index
        );


      if (
        isAppDataStorageKey(
          key
        )
      ) {

        keys.push(
          key
        );

      }

    }


    keys.forEach(
      key =>
        localStorage.removeItem(
          key
        )
    );


    Object.entries(
      snapshot ||
      {}
    )
      .forEach(
        (
          [
            key,
            value
          ]
        ) => {

          if (
            isAppDataStorageKey(
              key
            ) &&
            value !==
              null
          ) {

            localStorage.setItem(
              key,
              String(value)
            );

          }

        }
      );


    return;

  }


  await flushAppDataWrites();


  const database =
    await openChatiDatabase();


  await new Promise(

    (
      resolve,
      reject
    ) => {

      const transaction =
        database.transaction(
          APP_DATA_DB_STORE,
          "readwrite"
        );


      const store =
        transaction.objectStore(
          APP_DATA_DB_STORE
        );


      store.clear();


      Object.entries(
        snapshot ||
        {}
      )
        .forEach(
          (
            [
              key,
              value
            ]
          ) => {

            if (
              isAppDataStorageKey(
                key
              ) &&
              value !==
                null
            ) {

              store.put(
                String(value),
                key
              );

            }

          }
        );


      transaction.oncomplete =
        () => {

          database.close();
          resolve();

        };


      transaction.onerror =
        () => {

          database.close();
          reject(
            transaction.error ||
            new Error(
              "Could not replace Chati-AI app data."
            )
          );

        };

    }

  );


  appDataCache.clear();


  Object.entries(
    snapshot ||
    {}
  )
    .forEach(
      (
        [
          key,
          value
        ]
      ) => {

        if (
          isAppDataStorageKey(
            key
          ) &&
          value !==
            null
        ) {

          appDataCache.set(
            key,
            String(value)
          );

        }

      }
    );

}


async function initializeAppDataStorage() {

  try {

    await loadAppDataCacheFromIndexedDB();


    const legacySnapshot = {};
    const removeKeys = [];


    for (
      let index = 0;
      index < localStorage.length;
      index += 1
    ) {

      const key =
        localStorage.key(
          index
        );


      if (
        isAppDataStorageKey(
          key
        )
      ) {

        legacySnapshot[key] =
          localStorage.getItem(
            key
          );

        removeKeys.push(
          key
        );

      }

    }


    if (
      Object.keys(
        legacySnapshot
      ).length
    ) {

      const merged = {
        ...Object.fromEntries(
          appDataCache.entries()
        ),
        ...legacySnapshot
      };


      await replaceAppDataSnapshot(
        merged
      );


      removeKeys.forEach(
        key =>
          localStorage.removeItem(
            key
          )
      );


      console.log(
        "✅ Chati-AI local data migrated to IndexedDB"
      );

    }

  }

  catch (
    error
  ) {

    console.warn(
      "⚠️ IndexedDB app storage unavailable; using localStorage fallback:",
      error
    );


    appDataFallbackToLocalStorage =
      true;

  }

}


function getChatiLocalStorageSnapshot() {

  const snapshot = {};


  for (
    let index = 0;
    index < localStorage.length;
    index += 1
  ) {

    const key =
      localStorage.key(
        index
      );


    if (
      !key ||
      !key.startsWith(
        CHATI_STORAGE_PREFIX
      ) ||
      isAppDataStorageKey(
        key
      )
    ) {

      continue;

    }


    snapshot[key] =
      localStorage.getItem(
        key
      );

  }


  return snapshot;

}


function getBackupTextStats(
  storageSnapshot
) {

  let characterCount = 0;
  let groupCount = 0;
  let chatCount = 0;


  try {

    const storedCharacters =
      JSON.parse(
        storageSnapshot
          .chatiCharacters ||
        "[]"
      );


    if (
      Array.isArray(
        storedCharacters
      )
    ) {

      groupCount =
        storedCharacters
          .filter(
            item =>
              Boolean(
                item?.isGroup
              )
          )
          .length;


      characterCount =
        storedCharacters.length -
        groupCount;

    }

  }

  catch {
    // Keep stats at zero when older/corrupt data cannot be counted.
  }


  Object.entries(
    storageSnapshot
  )
    .forEach(
      (
        [
          key,
          value
        ]
      ) => {

        if (
          !key.startsWith(
            "chatiChats_"
          )
        ) {

          return;

        }


        try {

          const chats =
            JSON.parse(
              value ||
              "[]"
            );


          if (
            Array.isArray(
              chats
            )
          ) {

            chatCount +=
              chats.length;

          }

        }

        catch {
          // Ignore a single malformed chat key in the display-only stats.
        }

      }
    );


  return {
    characterCount,
    groupCount,
    chatCount
  };

}


function formatBackupBytes(
  bytes
) {

  if (
    !Number.isFinite(
      bytes
    ) ||
    bytes <= 0
  ) {

    return "0 B";

  }


  const units = [
    "B",
    "KB",
    "MB",
    "GB"
  ];


  const index =
    Math.min(
      Math.floor(
        Math.log(
          bytes
        ) /
        Math.log(
          1024
        )
      ),
      units.length - 1
    );


  const value =
    bytes /
    (
      1024 **
      index
    );


  return (
    `${value.toFixed(
      index === 0 ||
      value >= 10
        ? 0
        : 1
    )} ${units[index]}`
  );

}


function setBackupStatus(
  message,
  state = "neutral"
) {

  if (
    !backupStatusMessage
  ) {

    return;

  }


  backupStatusMessage
    .classList
    .remove(
      "is-working",
      "is-success",
      "is-error"
    );


  if (
    state !==
    "neutral"
  ) {

    backupStatusMessage
      .classList
      .add(
        `is-${state}`
      );

  }


  const text =
    backupStatusMessage
      .querySelector(
        "span:last-child"
      );


  if (text) {

    text.textContent =
      message;

  }

}


function setBackupBusy(
  busy
) {

  if (
    exportBackupBtn
  ) {

    exportBackupBtn.disabled =
      busy;

  }


  if (
    restoreBackupBtn
  ) {

    restoreBackupBtn.disabled =
      busy;

  }


  if (
    backupIncludeMedia
  ) {

    backupIncludeMedia.disabled =
      busy;

  }

}


async function getStoredMediaEntries() {

  const database =
    await openMediaDatabase();


  return new Promise(

    (
      resolve,
      reject
    ) => {

      const entries = [];


      const transaction =
        database.transaction(
          MEDIA_DB_STORE,
          "readonly"
        );


      const store =
        transaction.objectStore(
          MEDIA_DB_STORE
        );


      const request =
        store.openCursor();


      request.onsuccess =
        () => {

          const cursor =
            request.result;


          if (!cursor) {

            return;

          }


          if (
            cursor.value
            instanceof Blob
          ) {

            entries.push({
              id:
                String(
                  cursor.key
                ),
              blob:
                cursor.value
            });

          }


          cursor.continue();

        };


      transaction.oncomplete =
        () => {

          database.close();

          resolve(
            entries
          );

        };


      transaction.onerror =
        () => {

          database.close();

          reject(
            transaction.error ||
            new Error(
              "Could not read stored media."
            )
          );

        };

    }

  );

}


function blobToDataUrl(
  blob
) {

  return new Promise(

    (
      resolve,
      reject
    ) => {

      const reader =
        new FileReader();


      reader.onload =
        () =>
          resolve(
            String(
              reader.result ||
              ""
            )
          );


      reader.onerror =
        () =>
          reject(
            reader.error ||
            new Error(
              "Could not encode stored media."
            )
          );


      reader.readAsDataURL(
        blob
      );

    }

  );

}


function dataUrlToBlob(
  dataUrl,
  fallbackType = ""
) {

  if (
    typeof dataUrl !==
      "string" ||
    !dataUrl.startsWith(
      "data:"
    )
  ) {

    throw new Error(
      "Backup media is invalid."
    );

  }


  const commaIndex =
    dataUrl.indexOf(
      ","
    );


  if (
    commaIndex < 0
  ) {

    throw new Error(
      "Backup media is invalid."
    );

  }


  const header =
    dataUrl.slice(
      5,
      commaIndex
    );


  const payload =
    dataUrl.slice(
      commaIndex + 1
    );


  const isBase64 =
    /;base64$/i
      .test(
        header
      );


  const mimeType =
    header
      .replace(
        /;base64$/i,
        ""
      ) ||
    fallbackType ||
    "application/octet-stream";


  let bytes;


  if (isBase64) {

    const binary =
      atob(
        payload
      );


    bytes =
      new Uint8Array(
        binary.length
      );


    for (
      let index = 0;
      index < binary.length;
      index += 1
    ) {

      bytes[index] =
        binary.charCodeAt(
          index
        );

    }

  }

  else {

    const text =
      decodeURIComponent(
        payload
      );


    bytes =
      new TextEncoder()
        .encode(
          text
        );

  }


  return new Blob(
    [
      bytes
    ],
    {
      type:
        mimeType
    }
  );

}


async function buildMediaBackup(
  keep = null
) {

  // keep(id): only these media items (e.g. the ones one chat uses).
  const stored =
    (await getStoredMediaEntries())
      .filter(
        entry =>
          !keep ||
          keep(
            entry.id
          )
      );


  const media = [];
  let totalBytes = 0;


  for (
    const entry of
    stored
  ) {

    totalBytes +=
      entry.blob.size ||
      0;


    media.push({
      id:
        entry.id,
      type:
        entry.blob.type ||
        "",
      size:
        entry.blob.size ||
        0,
      dataUrl:
        await blobToDataUrl(
          entry.blob
        )
    });

  }


  return {
    media,
    totalBytes
  };

}


function downloadBackupFile(
  backup,
  fileLabel = "backup"
) {

  const payload =
    JSON.stringify(
      backup,
      null,
      2
    );


  const blob =
    new Blob(
      [
        payload
      ],
      {
        type:
          "application/json"
      }
    );


  const url =
    URL.createObjectURL(
      blob
    );


  const link =
    document.createElement(
      "a"
    );


  const timestamp =
    new Date()
      .toISOString()
      .replace(
        /[:.]/g,
        "-"
      );


  link.href =
    url;

  link.download =
    `chati-ai-${fileLabel}-${timestamp}.json`;


  document.body.appendChild(
    link
  );


  link.click();
  link.remove();


  setTimeout(
    () =>
      URL.revokeObjectURL(
        url
      ),
    1000
  );


  return blob.size;

}


async function exportChatiBackup() {

  if (
    isSending
  ) {

    return;

  }


  const includeMedia =
    Boolean(
      backupIncludeMedia
        ?.checked
    );


  setBackupBusy(
    true
  );


  setBackupStatus(
    includeMedia
      ? "Preparing backup and collecting stored media..."
      : "Preparing backup...",
    "working"
  );


  try {

    await flushAppDataWrites();


    const localData =
      getChatiLocalStorageSnapshot();


    const appData =
      getChatiAppDataSnapshot();


    const textStats =
      getBackupTextStats({
        ...localData,
        ...appData
      });


    let media = [];
    let mediaBytes = 0;


    if (
      includeMedia
    ) {

      const mediaBackup =
        await buildMediaBackup();


      media =
        mediaBackup.media;

      mediaBytes =
        mediaBackup.totalBytes;

    }


    const backup = {
      format:
        CHATI_BACKUP_FORMAT,
      backupVersion:
        CHATI_BACKUP_VERSION,
      appVersion:
        CHATI_BACKUP_APP_VERSION,
      exportedAt:
        new Date()
          .toISOString(),
      sourceOrigin:
        window.location.origin,
      includesMedia:
        includeMedia,
      stats: {
        characters:
          textStats.characterCount,
        groups:
          textStats.groupCount,
        chats:
          textStats.chatCount,
        mediaItems:
          media.length,
        mediaBytes
      },
      localStorage:
        localData,
      appData,
      media
    };


    const fileBytes =
      downloadBackupFile(
        backup
      );


    if (
      backupDataStatus
    ) {

      backupDataStatus.textContent =
        "Backed up";

    }


    setBackupStatus(
      `Backup downloaded · ${textStats.characterCount} characters · ${textStats.groupCount} groups · ${textStats.chatCount} chats${includeMedia ? ` · ${media.length} media items (${formatBackupBytes(mediaBytes)})` : ""} · file ${formatBackupBytes(fileBytes)}.`,
      "success"
    );

  }

  catch (
    error
  ) {

    console.error(
      "Could not export Chati-AI backup:",
      error
    );


    setBackupStatus(
      "Backup failed. Your existing Chati-AI data was not changed.",
      "error"
    );

  }

  finally {

    setBackupBusy(
      false
    );

  }

}


// Chat menu › Export Chat: this character (or group) and this one chat,
// memory and its stored voice notes / videos included, as a backup file.
// Settings › Import Backup adds it to any device or account.
async function exportCurrentChat() {

  if (
    isSending ||
    !currentCharacter ||
    !currentChatId
  ) {

    return;

  }

  if (
    isPrivateChat(
      currentCharacter.id,
      currentChatId
    )
  ) {

    alert(
      spanishUi()
        ? "Los chats privados son temporales y no se pueden exportar."
        : "Private chats are temporary and can't be exported."
    );

    return;

  }

  try {

    await flushAppDataWrites();

    const chat =
      getStoredChat(
        currentCharacter.id,
        currentChatId
      );

    const appData =
      window.ChatiBackupMerge.buildChatExport(
        characters,
        currentCharacter.id,
        chat
      );

    if (
      !appData
    ) {

      return;

    }

    const chatText =
      JSON.stringify(
        chat
      );

    const mediaBackup =
      await buildMediaBackup(
        id =>
          chatText.includes(
            id
          )
      );

    const safeName =
      String(
        currentCharacter.name ||
        "chat"
      )
        .toLowerCase()
        .normalize("NFKD")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 40) ||
      "chat";

    downloadBackupFile(
      {
        format:
          CHATI_BACKUP_FORMAT,
        backupVersion:
          CHATI_BACKUP_VERSION,
        appVersion:
          CHATI_BACKUP_APP_VERSION,
        exportedAt:
          new Date()
            .toISOString(),
        sourceOrigin:
          window.location.origin,
        kind:
          "chat",
        includesMedia:
          mediaBackup.media.length > 0,
        stats: {
          characters:
            currentCharacter.isGroup ? 0 : 1,
          groups:
            currentCharacter.isGroup ? 1 : 0,
          chats:
            1,
          mediaItems:
            mediaBackup.media.length,
          mediaBytes:
            mediaBackup.totalBytes
        },
        localStorage:
          {},
        appData,
        media:
          mediaBackup.media
      },
      `chat-${safeName}`
    );

  }

  catch (
    error
  ) {

    console.error(
      "Could not export chat:",
      error
    );

    alert(
      spanishUi()
        ? "No se pudo exportar el chat. No se cambió nada."
        : "Could not export the chat. Nothing was changed."
    );

  }

}


async function applyMergedImport(
  merged
) {

  const currentLocal =
    getChatiLocalStorageSnapshot();

  Object.entries(
    merged.local ||
    {}
  )
    .forEach(
      (
        [
          key,
          value
        ]
      ) => {

        if (
          typeof value === "string" &&
          currentLocal[key] === undefined
        ) {

          localStorage.setItem(
            key,
            value
          );

        }

      }
    );

  Object.entries(
    merged.appData ||
    {}
  )
    .forEach(
      (
        [
          key,
          value
        ]
      ) => {

        if (
          key === "chatiCharacters" ||
          typeof value !== "string" ||
          getAppDataValue(
            key
          ) === value
        ) {

          return;

        }

        setAppDataValue(
          key,
          value
        );

      }
    );

  // Characters last: saveCharacters() announces the change, and by then
  // the imported chats are already in place for the chat sync.
  if (
    typeof merged.appData?.chatiCharacters === "string" &&
    getAppDataValue(
      "chatiCharacters"
    ) !== merged.appData.chatiCharacters
  ) {

    characters =
      JSON.parse(
        merged.appData.chatiCharacters
      )
        .map(
          normalizeCharacter
        );

    saveCharacters();

  }

  await flushAppDataWrites();

}


function isLegacyChatiBackup(
  data
) {

  if (
    !data ||
    typeof data !==
      "object" ||
    Array.isArray(
      data
    )
  ) {

    return false;

  }


  const entries =
    Object.entries(
      data
    );


  return (
    entries.length > 0 &&
    entries.some(
      (
        [
          key
        ]
      ) =>
        key.startsWith(
          CHATI_STORAGE_PREFIX
        )
    ) &&
    entries.every(
      (
        [
          key,
          value
        ]
      ) =>
        !key.startsWith(
          CHATI_STORAGE_PREFIX
        ) ||
        typeof value ===
          "string" ||
        value ===
          null
    )
  );

}


function normalizeImportedBackup(
  data
) {

  if (
    data?.format ===
      CHATI_BACKUP_FORMAT
  ) {

    if (
      Number(
        data.backupVersion
      ) >
      CHATI_BACKUP_VERSION
    ) {

      throw new Error(
        "This backup was created by a newer version of Chati-AI."
      );

    }


    if (
      !data.localStorage ||
      typeof data.localStorage !==
        "object" ||
      Array.isArray(
        data.localStorage
      )
    ) {

      throw new Error(
        "This backup does not contain valid Chati-AI local data."
      );

    }


    return {
      localStorage:
        data.localStorage,
      appData:
        data.appData &&
        typeof data.appData ===
          "object" &&
        !Array.isArray(
          data.appData
        )
          ? data.appData
          : {},
      media:
        Array.isArray(
          data.media
        )
          ? data.media
          : [],
      includesMedia:
        Boolean(
          data.includesMedia
        ),
      exportedAt:
        typeof data.exportedAt ===
          "string"
          ? data.exportedAt
          : "",
      legacy:
        false
    };

  }


  if (
    isLegacyChatiBackup(
      data
    )
  ) {

    return {
      localStorage:
        data,
      appData:
        {},
      media:
        [],
      includesMedia:
        false,
      exportedAt:
        "",
      legacy:
        true
    };

  }


  throw new Error(
    "This is not a recognized Chati-AI backup."
  );

}


function sanitizeImportedLocalStorage(
  storage
) {

  const clean = {};


  Object.entries(
    storage ||
    {}
  )
    .forEach(
      (
        [
          key,
          value
        ]
      ) => {

        if (
          typeof key !==
            "string" ||
          !key.startsWith(
            CHATI_STORAGE_PREFIX
          )
        ) {

          return;

        }


        if (
          typeof value ===
            "string"
        ) {

          clean[key] =
            value;

        }

        else if (
          value ===
          null
        ) {

          clean[key] =
            null;

        }

      }
    );


  if (
    !Object.keys(
      clean
    ).length
  ) {

    throw new Error(
      "The backup does not contain Chati-AI storage keys."
    );

  }


  return clean;

}


function splitImportedStorage(
  localStorageData,
  appDataData = {}
) {

  const local = {};
  const appData = {};


  const addEntries = (
    source,
    preferAppData = false
  ) => {

    Object.entries(
      source ||
      {}
    )
      .forEach(
        (
          [
            key,
            value
          ]
        ) => {

          if (
            typeof key !==
              "string" ||
            !key.startsWith(
              CHATI_STORAGE_PREFIX
            ) ||
            !(
              typeof value ===
                "string" ||
              value ===
                null
            )
          ) {

            return;

          }


          if (
            preferAppData ||
            isAppDataStorageKey(
              key
            )
          ) {

            if (
              isAppDataStorageKey(
                key
              )
            ) {

              appData[key] =
                value;

            }

            return;

          }


          local[key] =
            value;

        }
      );

  };


  addEntries(
    localStorageData,
    false
  );

  addEntries(
    appDataData,
    true
  );


  if (
    !Object.keys(
      local
    ).length &&
    !Object.keys(
      appData
    ).length
  ) {

    throw new Error(
      "The backup does not contain Chati-AI storage keys."
    );

  }


  return {
    local,
    appData
  };

}


async function restoreBackupMedia(
  media
) {

  if (
    !Array.isArray(
      media
    ) ||
    !media.length
  ) {

    return 0;

  }


  let restored = 0;


  for (
    const entry of
    media
  ) {

    if (
      !entry ||
      typeof entry.id !==
        "string" ||
      !entry.id ||
      typeof entry.dataUrl !==
        "string"
    ) {

      continue;

    }


    if (
      isPrivateMediaId(
        entry.id
      )
    ) {

      continue;

    }


    const blob =
      dataUrlToBlob(
        entry.dataUrl,
        typeof entry.type ===
          "string"
          ? entry.type
          : ""
      );


    await putMediaBlob(
      entry.id,
      blob
    );


    restored += 1;

  }


  return restored;

}


function replaceChatiLocalStorage(
  imported
) {

  const before =
    getChatiLocalStorageSnapshot();


  try {

    const removeKeys = [];


    for (
      let index = 0;
      index < localStorage.length;
      index += 1
    ) {

      const key =
        localStorage.key(
          index
        );


      if (
        key?.startsWith(
          CHATI_STORAGE_PREFIX
        )
      ) {

        removeKeys.push(
          key
        );

      }

    }


    removeKeys
      .forEach(
        key =>
          localStorage.removeItem(
            key
          )
      );


    Object.entries(
      imported
    )
      .forEach(
        (
          [
            key,
            value
          ]
        ) => {

          if (
            value !==
            null
          ) {

            localStorage.setItem(
              key,
              value
            );

          }

        }
      );

  }

  catch (
    error
  ) {

    const rollbackKeys = [];


    for (
      let index = 0;
      index < localStorage.length;
      index += 1
    ) {

      const key =
        localStorage.key(
          index
        );


      if (
        key?.startsWith(
          CHATI_STORAGE_PREFIX
        )
      ) {

        rollbackKeys.push(
          key
        );

      }

    }


    rollbackKeys
      .forEach(
        key =>
          localStorage.removeItem(
            key
          )
      );


    Object.entries(
      before
    )
      .forEach(
        (
          [
            key,
            value
          ]
        ) => {

          if (
            value !==
            null
          ) {

            localStorage.setItem(
              key,
              value
            );

          }

        }
      );


    throw error;

  }

}


async function replaceChatiPersistentStorage(
  importedLocal,
  importedAppData
) {

  const beforeLocal =
    getChatiLocalStorageSnapshot();

  const beforeAppData =
    getChatiAppDataSnapshot();


  replaceChatiLocalStorage(
    importedLocal
  );


  try {

    await replaceAppDataSnapshot(
      importedAppData
    );


    const legacyHeavyKeys = [];


    for (
      let index = 0;
      index < localStorage.length;
      index += 1
    ) {

      const key =
        localStorage.key(
          index
        );


      if (
        isAppDataStorageKey(
          key
        )
      ) {

        legacyHeavyKeys.push(
          key
        );

      }

    }


    legacyHeavyKeys.forEach(
      key =>
        localStorage.removeItem(
          key
        )
    );

  }

  catch (
    error
  ) {

    replaceChatiLocalStorage(
      beforeLocal
    );


    try {

      await replaceAppDataSnapshot(
        beforeAppData
      );

    }

    catch (
      rollbackError
    ) {

      console.error(
        "Could not roll back app data after restore failure:",
        rollbackError
      );

    }


    throw error;

  }

}


async function restoreChatiBackupFile(
  file
) {

  if (
    !file
  ) {

    return;

  }


  setBackupBusy(
    true
  );


  setBackupStatus(
    "Reading backup...",
    "working"
  );


  try {

    const text =
      await file.text();


    let parsed;


    try {

      parsed =
        JSON.parse(
          text
        );

    }

    catch {

      throw new Error(
        "The selected file is not valid JSON."
      );

    }


    const backup =
      normalizeImportedBackup(
        parsed
      );


    const storage =
      splitImportedStorage(
        backup.localStorage,
        backup.appData
      );


    // Import INTO what is already saved: new characters, groups and chats
    // are added, nothing saved is replaced or deleted. Signed in, the
    // added characters and chats then upload to the account like any
    // other saved chat (cloud sync picks up new local items).
    await flushAppDataWrites();

    const merged =
      window.ChatiBackupMerge.mergeBackup(
        {
          local:
            getChatiLocalStorageSnapshot(),
          appData:
            getChatiAppDataSnapshot()
        },
        storage
      );

    const stats =
      merged.stats;


    const mediaCount =
      backup.media.length;


    const confirmation =
      window.confirm(
        spanishUi()
          ? `¿Importar esta copia de Chati-AI?\n\nNuevos: ${stats.addedCharacters} personajes · ${stats.addedGroups} grupos · ${stats.addedChats} chats\nYa guardados (se quedan igual): ${stats.keptCharacters}\n\nNo se borra ni se reemplaza nada de lo que ya tienes.`
          : `Import this Chati-AI backup?\n\nNew: ${stats.addedCharacters} characters · ${stats.addedGroups} groups · ${stats.addedChats} chats\nAlready saved (kept as they are): ${stats.keptCharacters}\n\nNothing you have saved is deleted or replaced.`
      );


    if (
      !confirmation
    ) {

      setBackupStatus(
        "Import cancelled. Nothing was changed.",
        "neutral"
      );

      return;

    }


    setBackupStatus(
      mediaCount
        ? "Importing saved media and chats..."
        : "Importing chats...",
      "working"
    );


    let restoredMedia = 0;


    if (
      mediaCount
    ) {

      restoredMedia =
        await restoreBackupMedia(
          backup.media
        );

    }


    // Write only what the import added, through the app's own save path
    // (in-memory copy + IndexedDB queue + the change event cloud sync
    // listens to). Replacing the whole database here left the in-memory
    // copy stale: signed in, the next sync save wrote the old character
    // list back over the import, and the clear also wiped sync state.
    await applyMergedImport(
      merged
    );


    if (
      backupDataStatus
    ) {

      backupDataStatus.textContent =
        "Imported";

    }


    setBackupStatus(
      spanishUi()
        ? `Importación lista · ${stats.addedCharacters} personajes · ${stats.addedGroups} grupos · ${stats.addedChats} chats agregados${restoredMedia ? ` · ${restoredMedia} archivos` : ""}. Recargando Chati-AI...`
        : `Import complete · ${stats.addedCharacters} characters · ${stats.addedGroups} groups · ${stats.addedChats} chats added${restoredMedia ? ` · ${restoredMedia} media items` : ""}. Reloading Chati-AI...`,
      "success"
    );


    setTimeout(
      () =>
        window.location.reload(),
      650
    );

  }

  catch (
    error
  ) {

    console.error(
      "Could not restore Chati-AI backup:",
      error
    );


    setBackupStatus(
      error?.message ||
      "Restore failed. Your existing Chati-AI data was not changed.",
      "error"
    );

  }

  finally {

    setBackupBusy(
      false
    );


    if (
      backupFileInput
    ) {

      backupFileInput.value =
        "";

    }

  }

}


function spanishUi() {
  return window.ChatiI18n?.lang === "es";
}


// Settings › Backup: characters with the same name and information, each
// with its chat count and a button to delete that copy.
function renderDuplicateCharacters() {

  const box =
    document.getElementById(
      "duplicateCharacters"
    );

  const list =
    document.getElementById(
      "duplicateCharactersList"
    );

  if (
    !box ||
    !list ||
    !window.ChatiBackupMerge
  ) {

    return;

  }

  const sets =
    window.ChatiBackupMerge.findDuplicateCharacters(
      characters
    );

  list.replaceChildren();

  box.classList.toggle(
    "hidden",
    !sets.length
  );

  sets.forEach(
    set => {

      const row =
        document.createElement(
          "div"
        );

      row.className =
        "duplicate-set";

      set.forEach(
        (
          character,
          index
        ) => {

          const item =
            document.createElement(
              "div"
            );

          item.className =
            "duplicate-item";

          const label =
            document.createElement(
              "span"
            );

          const chatCount =
            getCharacterChats(
              character.id
            ).length;

          const created =
            Number(character.createdAt)
              ? new Date(Number(character.createdAt)).toLocaleDateString()
              : "";

          label.textContent =
            `${character.name} · ${spanishUi() ? "copia" : "copy"} ${index + 1} · ${chatCount} chat${chatCount === 1 ? "" : "s"}${created ? ` · ${created}` : ""}`;

          const remove =
            document.createElement(
              "button"
            );

          remove.type =
            "button";

          remove.className =
            "duplicate-delete-btn";

          remove.textContent =
            spanishUi() ? "Eliminar" : "Delete";

          remove.addEventListener(
            "click",
            () => {

              if (
                isSending ||
                !confirm(
                  spanishUi()
                    ? `¿Eliminar esta copia de "${character.name}" (${chatCount} chat${chatCount === 1 ? "" : "s"})?\n\nLa otra copia se queda.`
                    : `Delete this copy of "${character.name}" (${chatCount} chat${chatCount === 1 ? "" : "s"})?\n\nThe other copy stays.`
                )
              ) {

                return;

              }

              const wasOpen =
                currentCharacter &&
                String(currentCharacter.id) ===
                  String(character.id);

              deleteStandaloneCharacterPermanently(
                character
              );

              if (
                wasOpen
              ) {

                currentChatId =
                  null;

                currentCharacter =
                  null;

                showHomeView();

              }

              renderCharacters();

              renderDuplicateCharacters();

              refreshBackupDataStatus();

            }
          );

          item.append(
            label,
            remove
          );

          row.append(
            item
          );

        }
      );

      list.append(
        row
      );

    }
  );

}


function refreshBackupDataStatus() {

  if (
    !backupDataStatus
  ) {

    return;

  }


  try {

    const snapshot = {
      ...getChatiLocalStorageSnapshot(),
      ...getChatiAppDataSnapshot()
    };


    const stats =
      getBackupTextStats(
        snapshot
      );


    backupDataStatus.textContent =
      `${stats.characterCount + stats.groupCount} saved`;

  }

  catch {

    backupDataStatus.textContent =
      "Local";

  }

}


function isMobileLayout() {

  const compactViewport =
    window.matchMedia(
      MOBILE_LAYOUT_QUERY
    ).matches;

  const touchFirstDevice =
    Number(
      navigator.maxTouchPoints ||
      0
    ) > 0 &&
    window.matchMedia(
      MOBILE_POINTER_QUERY
    ).matches;

  return (
    compactViewport ||
    touchFirstDevice
  );

}


function updateMobileViewportHeight() {

  const viewport =
    window.visualViewport;


  const height =
    Math.max(
      320,
      Math.round(
        viewport?.height ||
        window.innerHeight
      )
    );


  document.documentElement
    .style
    .setProperty(
      "--app-height",
      `${height}px`
    );


  if (
    isMobileLayout()
  ) {

    const keyboardOpen =
      Boolean(
        viewport &&
        window.innerHeight -
          viewport.height >
          120
      );


    document.body
      .classList
      .toggle(
        "mobile-keyboard-open",
        keyboardOpen
      );

  }

}


function stabilizeMobileChatViewport() {

  if (
    !isMobileLayout() ||
    !chatView ||
    chatView.classList.contains(
      "hidden"
    )
  ) {

    return;

  }


  updateMobileViewportHeight();


  if (
    document.activeElement ===
      messageInput &&
    messages
  ) {

    requestAnimationFrame(
      () => {

        messages.scrollTo({

          top:

            messages.scrollHeight,

          behavior:

            "instant"

        });

      }
    );

  }

}


function setMobileSidebarOpen(
  open
) {

  const shouldOpen =
    Boolean(open) &&
    isMobileLayout();


  sidebar
    ?.classList
    .toggle(
      "mobile-open",
      shouldOpen
    );


  sidebarMobileOverlay
    ?.classList
    .toggle(
      "hidden",
      !shouldOpen
    );


  mobileSidebarBtn
    ?.setAttribute(
      "aria-expanded",
      shouldOpen
        ? "true"
        : "false"
    );


  document.body
    .classList
    .toggle(
      "mobile-sidebar-open",
      shouldOpen
    );

}


function closeMobileSidebar() {

  setMobileSidebarOpen(
    false
  );

}


function syncMobileFloatingMenus() {

  const mobile =
    isMobileLayout();


  const chatMenuHome =
    chatMenuBtn
      ?.closest(
        ".chat-menu-wrapper"
      );


  const menuPairs = [

    [
      newChatMenu,
      newChatMenuWrapper
    ],

    [
      chatMenu,
      chatMenuHome
    ]

  ];


  menuPairs.forEach(
    ([menu, home]) => {

      if (
        !menu ||
        !home
      ) {

        return;

      }


      if (mobile) {

        if (
          menu.parentElement !==
          document.body
        ) {

          document.body
            .appendChild(
              menu
            );

        }


        menu.classList.add(
          "mobile-floating-menu"
        );

      }

      else {

        if (
          menu.parentElement !==
          home
        ) {

          home.appendChild(
            menu
          );

        }


        menu.classList.remove(
          "mobile-floating-menu"
        );

      }

    }
  );

}


function syncMobileShellState() {

  const mobile =
    isMobileLayout();


  document.body
    .classList
    .toggle(
      "mobile-layout",
      mobile
    );


  if (mobile) {

    /* Mobile uses an off-canvas drawer, never the desktop compact sidebar. */
    sidebar
      ?.classList
      .remove(
        "is-collapsed"
      );

  }

  else {

    setSidebarCollapsed(
      getSidebarCollapsedPreference(),
      {
        persist: false
      }
    );

  }


  const chatActive =
    mobile &&
    chatView &&
    !chatView.classList
      .contains(
        "hidden"
      );


  document.body
    .classList
    .toggle(
      "mobile-chat-active",
      Boolean(chatActive)
    );


  if (
    !mobile ||
    chatActive
  ) {

    closeMobileSidebar();

  }


  syncMobileFloatingMenus();

  updateMobileViewportHeight();

}


if (
  window.visualViewport
) {

  window.visualViewport
    .addEventListener(
      "resize",
      stabilizeMobileChatViewport
    );


  window.visualViewport
    .addEventListener(
      "scroll",
      stabilizeMobileChatViewport
    );

}


messageInput
  ?.addEventListener(
    "focus",
    () => {

      if (
        !isMobileLayout()
      ) {

        return;

      }


      closeNewChatMenu();
      closeChatMenu();
      closeMediaAttachMenu();


      requestAnimationFrame(
        stabilizeMobileChatViewport
      );

    }
  );


messageInput
  ?.addEventListener(
    "blur",
    () => {

      if (
        !isMobileLayout()
      ) {

        return;

      }


      window.setTimeout(
        stabilizeMobileChatViewport,
        80
      );

    }
  );


function restoreMobileChatViewport() {

  if (
    !isMobileLayout()
  ) {

    return;

  }


  const refresh = () => {

    updateMobileViewportHeight();


    try {

      window.scrollTo(
        0,
        0
      );

    }

    catch {
      // Ignore browsers that block programmatic scroll.
    }


    if (
      messages &&
      document.activeElement ===
        messageInput
    ) {

      messages.scrollTo({

        top:

          messages.scrollHeight,

        behavior:

          "instant"

      });

    }

  };


  refresh();


  window.setTimeout(
    refresh,
    80
  );

  window.setTimeout(
    refresh,
    180
  );

  window.setTimeout(
    refresh,
    360
  );

}


messageInput
  ?.addEventListener(
    "focus",
    restoreMobileChatViewport
  );


messageInput
  ?.addEventListener(
    "blur",
    restoreMobileChatViewport
  );


window.addEventListener(
  "orientationchange",
  () => {

    window.setTimeout(
      restoreMobileChatViewport,
      180
    );

  }
);


function getSidebarCollapsedPreference() {

  const saved =
    localStorage.getItem(
      SIDEBAR_COLLAPSED_KEY
    );


  if (saved === "true") {

    return true;

  }


  if (saved === "false") {

    return false;

  }


  return window.matchMedia(
    "(max-width: 700px)"
  ).matches;

}


function setSidebarCollapsed(
  collapsed,
  { persist = true } = {}
) {

  if (!sidebar) {

    return;

  }


  sidebar
    .classList
    .toggle(
      "is-collapsed",
      collapsed
    );


  sidebarCollapseBtn
    ?.setAttribute(
      "aria-expanded",
      collapsed
        ? "false"
        : "true"
    );


  sidebarCollapseBtn
    ?.setAttribute(
      "aria-label",
      collapsed
        ? "Expand sidebar"
        : "Collapse sidebar"
    );


  sidebarCollapseBtn
    ?.setAttribute(
      "data-tooltip",
      collapsed
        ? "Expand sidebar"
        : "Collapse sidebar"
    );


  if (persist) {

    localStorage.setItem(
      SIDEBAR_COLLAPSED_KEY,
      collapsed
        ? "true"
        : "false"
    );

  }

}


function setSidebarViewState(
  view
) {

  chatsBtn
    ?.classList
    .toggle(
      "active",
      view === "chats"
    );


  createBtn
    ?.classList
    .toggle(
      "active",
      view === "create"
    );

}


function updateSidebarSearchClear() {

  sidebarSearchClear
    ?.classList
    .toggle(
      "hidden",
      !sidebarSearchQuery
    );


  sidebarSearch
    ?.classList
    .toggle(
      "has-query",
      Boolean(
        sidebarSearchQuery
      )
    );

}


function clearSidebarSearch() {

  sidebarSearchQuery = "";


  if (sidebarSearchInput) {

    sidebarSearchInput.value = "";

  }


  updateSidebarSearchClear();
  renderCharacters();
  renderChatHistory();

}


function updateSidebarPrivateStatus(
  active,
  isGroup = false
) {

  sidebarPrivateIndicator
    ?.classList
    .toggle(
      "hidden",
      !active
    );


  if (sidebarPrivateTitle) {

    sidebarPrivateTitle.textContent =
      isGroup
        ? "Private group session"
        : "Private session";

  }


  if (sidebarPrivateSubtitle) {

    sidebarPrivateSubtitle.textContent =
      "Not saved";

  }


  if (sidebarPrivateIndicator) {

    sidebarPrivateIndicator.dataset.tooltip =
      isGroup
        ? "Private group session"
        : "Private session";

  }


  sidebar
    ?.classList
    .toggle(
      "has-private-session",
      Boolean(active)
    );

}



function isGroupCharacter(
  value
) {

  return Boolean(
    value?.isGroup
  );

}


function getStandaloneCharacters() {

  return characters.filter(
    item =>
      !isGroupCharacter(item)
  );

}


function getGroups() {

  return characters.filter(
    isGroupCharacter
  );

}


function getCharacterById(
  characterId
) {

  return characters.find(
    item =>
      !isGroupCharacter(item) &&
      String(item.id) ===
        String(characterId)
  ) || null;

}


function getGroupMembers(
  group
) {

  if (
    !isGroupCharacter(group) ||
    !Array.isArray(group.memberIds)
  ) {

    return [];

  }


  return group.memberIds
    .map(
      getCharacterById
    )
    .filter(Boolean);

}


function getGroupResponderKey(
  groupId
) {

  return `chatiGroupResponder_${groupId}`;

}


function getInitials(
  name,
  fallback = "C"
) {

  const clean =
    String(name || "")
      .trim();


  if (!clean) {

    return fallback;

  }


  return clean
    .split(/\s+/)
    .slice(0, 2)
    .map(part => part[0])
    .join("")
    .toUpperCase();

}


function createAvatarChip(
  character,
  extraClass = ""
) {

  const chip =
    document.createElement(
      "span"
    );


  chip.className =
    `group-avatar-chip ${extraClass}`
      .trim();


  if (character?.image) {

    const image =
      document.createElement(
        "img"
      );


    image.src =
      character.image;


    image.alt = "";


    chip.appendChild(
      image
    );

  }

  else {

    chip.textContent =
      getInitials(
        character?.name
      );

  }


  return chip;

}


function fillAvatarStack(
  container,
  members,
  limit = 3
) {

  if (!container) {

    return;

  }


  container.innerHTML = "";


  members
    .slice(0, limit)
    .forEach(
      member =>
        container.appendChild(
          createAvatarChip(
            member
          )
        )
    );


  if (
    members.length > limit
  ) {

    const more =
      document.createElement(
        "span"
      );


    more.className =
      "group-avatar-chip group-avatar-more";


    more.textContent =
      `+${members.length - limit}`;


    container.appendChild(
      more
    );

  }

}


function getSelectedGroupResponder() {

  if (
    !isGroupCharacter(
      currentCharacter
    )
  ) {

    return null;

  }


  const members =
    getGroupMembers(
      currentCharacter
    );


  let selected =
    members.find(
      member =>
        String(member.id) ===
          String(currentGroupResponderId)
    );


  if (!selected) {

    selected =
      members[0] ||
      null;


    currentGroupResponderId =
      selected?.id ||
      null;

  }


  return selected;

}


function getMessageSpeaker(
  message
) {

  if (
    message?.sender !== "character"
  ) {

    return null;

  }


  if (
    isGroupCharacter(
      currentCharacter
    )
  ) {

    return (
      getCharacterById(
        message.characterId
      ) ||
      {
        id:
          message.characterId ||
          "unknown",
        name:
          message.characterName ||
          "Character",
        image: ""
      }
    );

  }


  return currentCharacter;

}


function buildGroupContextInstructions(
  responder,
  group
) {

  const members =
    getGroupMembers(
      group
    );


  const roster =
    members
      .map(

        member => {

          const appearance =
            normalizeAppearanceProfile(
              member.appearance
            );

          const visual = [
            appearance.physical
              ? `appearance: ${appearance.physical}`
              : "",
            (
              appearance.startingOutfit ||
              appearance.defaultOutfit
            )
              ? `base outfit: ${appearance.startingOutfit || appearance.defaultOutfit}`
              : "",
            appearance.accessories
              ? `accessories/equipment: ${appearance.accessories}`
              : ""
          ]
            .filter(Boolean)
            .join("; ");


          return (
            `- ${member.name}` +
            (visual
              ? ` — ${visual}`
              : "")
          );

        }

      )
      .join("\n");


  return `
GROUP CHAT CONTEXT

You are currently inside the shared group conversation "${group.name}".

Participants:
${roster || "No participants listed."}

${String(group.scenario || "").trim() ? `Scene / setting: ${String(group.scenario).trim()}
` : ""}You are responding ONLY as ${responder.name}.
The group is one shared in-world conversation. You are NOT automatically speaking only to the user.
Treat prior assistant messages prefixed with another participant's name as things that participant already said or did in the shared scene.
The user may choose speakers one after another without sending a new in-world message between them. When that happens, continue naturally from the latest in-world speaker or event.
If another participant just asked ${responder.name} a question, challenged them, addressed them, reacted to them, or did something that naturally calls for a response, answer or react to that participant directly when appropriate.
${responder.name} may address, question, disagree with, support, interrupt, tease, threaten, or otherwise interact with any other participant when it fits the established personalities and scene.
Do not write dialogue, actions, thoughts, decisions, or replies FOR the other group characters. Leave their next turns open for the user to select them.
Do not recap the whole conversation just because the speaker changed. Continue from the immediate conversational beat.
Maintain the same shared timeline, location, relationships, injuries, objects, appearance states, and events across all participants.
`.trim();

}


function uid(prefix) {

  return (
    `${prefix}_${Date.now()}_` +
    Math.random()
      .toString(36)
      .slice(2, 9)
  );

}


function createChatId() {

  return uid(
    "chat"
  );

}


function createMessageId() {

  return uid(
    "msg"
  );

}


function createPinId() {

  return uid(
    "pin"
  );

}


function clamp(
  number,
  minimum,
  maximum
) {

  return Math.max(

    minimum,

    Math.min(
      maximum,
      number
    )

  );

}


function normalizeAppearanceProfile(
  value
) {

  const appearance =
    value &&
    typeof value ===
      "object"
      ? value
      : {};


  return {

    physical:
      typeof appearance.physical ===
      "string"
        ? appearance.physical
        : "",

    defaultOutfit:
      typeof appearance.defaultOutfit ===
      "string"
        ? appearance.defaultOutfit
        : "",

    startingOutfit:
      typeof appearance.startingOutfit ===
      "string"
        ? appearance.startingOutfit
        : "",

    accessories:
      typeof appearance.accessories ===
      "string"
        ? appearance.accessories
        : "",

    maintainContinuity:
      appearance.maintainContinuity !==
        false

  };

}


function createInitialCurrentAppearance(
  ownerCharacter = null
) {

  if (!ownerCharacter) {

    return {
      characters: []
    };

  }


  const participants =
    isGroupCharacter(
      ownerCharacter
    )
      ? getGroupMembers(
          ownerCharacter
        )
      : [ownerCharacter];


  return {

    characters:
      participants
        .filter(Boolean)
        .map(

          participant => {

            const appearance =
              normalizeAppearanceProfile(
                participant.appearance
              );


            return {

              characterId:
                String(
                  participant.id ??
                  ""
                ),

              characterName:
                participant.name ||
                "Character",

              outfit:
                appearance.startingOutfit ||
                appearance.defaultOutfit ||
                "",

              condition:
                "",

              accessories:
                appearance.accessories ||
                "",

              temporaryChanges:
                []

            };

          }

        )

  };

}


function normalizeCurrentAppearance(
  value
) {

  const entries =
    Array.isArray(
      value?.characters
    )
      ? value.characters
      : [];


  return {

    characters:
      entries
        .map(

          item => {

            if (
              !item ||
              typeof item !==
                "object"
            ) {

              return null;

            }


            return {

              characterId:
                String(
                  item.characterId ??
                  ""
                ),

              characterName:
                typeof item.characterName ===
                "string"
                  ? item.characterName
                  : "Character",

              outfit:
                typeof item.outfit ===
                "string"
                  ? item.outfit
                  : "",

              condition:
                typeof item.condition ===
                "string"
                  ? item.condition
                  : "",

              accessories:
                typeof item.accessories ===
                "string"
                  ? item.accessories
                  : "",

              temporaryChanges:
                Array.isArray(
                  item.temporaryChanges
                )
                  ? item
                      .temporaryChanges
                      .filter(
                        change =>
                          typeof change ===
                          "string"
                      )
                  : []

            };

          }

        )
        .filter(Boolean)

  };

}


function createEmptyMemory(
  ownerCharacter = null
) {

  return {

    summary: "",

    userDetails: [],

    importantFacts: [],

    currentScene: "",

    currentAppearance:
      createInitialCurrentAppearance(
        ownerCharacter
      ),

    relationshipState: "",

    unresolvedThreads: [],

    pinnedMemories: [],

    lastProcessedMessageCount: 0,

    updatedAt: null,

    needsFullRebuild: false

  };

}


function normalizePinnedMemories(
  value
) {

  if (
    !Array.isArray(value)
  ) {

    return [];

  }


  return value
    .map(

      item => {

        if (
          typeof item ===
          "string"
        ) {

          return {

            id:
              createPinId(),

            text:
              item,

            sourceMessageId:
              null,

            createdAt:
              Date.now()

          };

        }


        if (
          !item ||
          typeof item !==
            "object" ||
          typeof item.text !==
            "string"
        ) {

          return null;

        }


        return {

          id:
            item.id ||
            createPinId(),

          text:
            item.text,

          sourceMessageId:
            item.sourceMessageId ||
            null,

          createdAt:
            item.createdAt ||
            Date.now()

        };

      }

    )
    .filter(Boolean);

}


function normalizeMemory(
  memory
) {

  if (
    !memory ||
    typeof memory !==
      "object"
  ) {

    return createEmptyMemory();

  }


  return {

    summary:
      typeof memory.summary ===
      "string"
        ? memory.summary
        : "",


    userDetails:
      Array.isArray(
        memory.userDetails
      )
        ? memory
            .userDetails
            .filter(

              item =>
                typeof item ===
                "string"

            )
        : [],


    importantFacts:
      Array.isArray(
        memory.importantFacts
      )
        ? memory
            .importantFacts
            .filter(

              item =>
                typeof item ===
                "string"

            )
        : [],


    currentScene:
      typeof memory.currentScene ===
      "string"
        ? memory.currentScene
        : "",


    currentAppearance:
      normalizeCurrentAppearance(
        memory.currentAppearance
      ),


    relationshipState:
      typeof memory.relationshipState ===
      "string"
        ? memory.relationshipState
        : "",


    unresolvedThreads:
      Array.isArray(
        memory.unresolvedThreads
      )
        ? memory
            .unresolvedThreads
            .filter(

              item =>
                typeof item ===
                "string"

            )
        : [],


    pinnedMemories:
      normalizePinnedMemories(
        memory.pinnedMemories
      ),


    lastProcessedMessageCount:
      Number.isFinite(
        memory.lastProcessedMessageCount
      )
        ? memory.lastProcessedMessageCount
        : 0,


    updatedAt:
      memory.updatedAt ||
      null,


    needsFullRebuild:
      Boolean(
        memory.needsFullRebuild
      )

  };

}


function normalizeAttachment(
  attachment
) {

  if (
    !attachment ||
    typeof attachment !==
      "object"
  ) {

    return null;

  }


  let type =
    typeof attachment.type ===
    "string"
      ? attachment.type
      : "";


  if (
    !type &&
    typeof attachment.dataUrl ===
      "string" &&
    attachment.dataUrl.startsWith(
      "data:image/"
    )
  ) {

    type =
      "image";

  }


  if (
    ![
      "image",
      "audio",
      "video"
    ].includes(type)
  ) {

    return null;

  }


  const normalized = {

    type,

    note:
      typeof attachment.note ===
      "string"
        ? attachment.note
        : "",

    mimeType:
      typeof attachment.mimeType ===
      "string"
        ? attachment.mimeType
        : "",

    name:
      typeof attachment.name ===
      "string"
        ? attachment.name
        : `${type}-reference`,

    duration:
      Number.isFinite(
        attachment.duration
      )
        ? attachment.duration
        : null,

    mediaId:
      typeof attachment.mediaId ===
      "string"
        ? attachment.mediaId
        : null,

    thumbnailDataUrl:
      typeof attachment.thumbnailDataUrl ===
        "string" &&
      attachment.thumbnailDataUrl.startsWith(
        "data:image/"
      )
        ? attachment.thumbnailDataUrl
        : ""

  };


  if (
    type ===
    "image"
  ) {

    normalized.dataUrl =
      typeof attachment.dataUrl ===
        "string" &&
      attachment.dataUrl.startsWith(
        "data:image/"
      )
        ? attachment.dataUrl
        : "";


    if (
      !normalized.dataUrl
    ) {

      return null;

    }

  }


  if (
    (
      type ===
        "audio" ||
      type ===
        "video"
    ) &&
    !normalized.mediaId
  ) {

    return null;

  }


  return normalized;

}


function normalizeMessage(
  message
) {

  const sender =
    message?.sender ===
    "character"

      ? "character"

      : (
          message?.sender ===
          "system"

            ? "system"

            : "user"
        );


  let variants = [];

  let activeVariant = 0;


  if (
    sender ===
    "character"
  ) {

    if (
      Array.isArray(
        message?.variants
      ) &&
      message.variants.length
    ) {

      variants =
        message
          .variants
          .filter(

            item =>
              typeof item ===
              "string"

          );

    }


    if (
      !variants.length
    ) {

      variants = [

        typeof message?.text ===
        "string"

          ? message.text

          : ""

      ];

    }


    activeVariant =
      clamp(

        Number.isFinite(
          message?.activeVariant
        )
          ? message.activeVariant
          : 0,

        0,

        variants.length - 1

      );

  }


  const text =
    sender ===
    "character"

      ? variants[
          activeVariant
        ]

      : (
          typeof message?.text ===
          "string"

            ? message.text

            : ""
        );


  return {

    ...message,

    id:
      message?.id ||
      createMessageId(),

    sender,

    text,

    variants,

    activeVariant,

    attachment:
      normalizeAttachment(
        message?.attachment
      ),

    time:
      message?.time ||
      Date.now()

  };

}


function getMessageText(
  message
) {

  if (!message) {

    return "";

  }


  if (
    message.sender !==
    "character"
  ) {

    return (
      message.text ||
      ""
    );

  }


  const normalized =
    normalizeMessage(
      message
    );


  return (

    normalized
      .variants[
        normalized.activeVariant
      ] ||

    ""

  );

}


function normalizeChat(
  chat
) {

  return {

    ...chat,

    id:
      chat?.id ||
      createChatId(),

    title:
      chat?.title ||
      "New Chat",

    createdAt:
      chat?.createdAt ||
      Date.now(),

    updatedAt:
      chat?.updatedAt ||
      Date.now(),

    messages:
      Array.isArray(
        chat?.messages
      )
        ? chat.messages.map(
            normalizeMessage
          )
        : [],

    memory:
      normalizeMemory(
        chat?.memory
      )

  };

}


function normalizeExamples(
  value
) {

  if (
    !Array.isArray(value)
  ) {

    return [];

  }


  // Examples are only lines the character says. Older characters also had a
  // "user message" in each example; it is dropped here, so every saved
  // character shows and uses only its own lines.
  return value
    .map(

      example => ({

        user:
          "",

        character:
          typeof example === "string"
            ? example.trim()
            : typeof example?.character ===
              "string"
              ? example.character.trim()
              : ""

      })

    )
    .filter(

      example =>
        example.character

    );

}


function normalizeCharacter(
  character
) {

  return {

    ...character,

    id:
      character?.id ||
      Date.now(),

    name:
      typeof character?.name ===
      "string"
        ? character.name
        : "Unnamed Character",

    image:
      typeof character?.image ===
      "string"
        ? character.image
        : "",

    pronouns:
      [
        "N/A",
        "HE",
        "SHE",
        "THEY"
      ].includes(
        character?.pronouns
      )
        ? character.pronouns
        : "N/A",

    bio:
      typeof character?.bio ===
      "string"
        ? character.bio
        : (
            typeof character?.description ===
            "string"
              ? character.description
              : ""
          ),

    description:
      typeof character?.bio ===
      "string"
        ? character.bio
        : (
            typeof character?.description ===
            "string"
              ? character.description
              : ""
          ),

    personality:
      typeof character?.personality ===
      "string"
        ? character.personality
        : "",

    flaws:
      typeof character?.flaws ===
      "string"
        ? character.flaws
        : "",

    scenario:
      typeof character?.scenario ===
      "string"
        ? character.scenario
        : "",

    instructions:
      typeof character?.instructions ===
      "string"
        ? character.instructions
        : "",

    // Filter / No Filter switch (Edit character).
    noFilter:
      character?.noFilter === true,
    // Adult (explicit) sits on top of No Filter.
    adultContent:
      character?.noFilter === true &&
      character?.adultContent === true,

    replyLength:
      ["auto", "short", "medium", "long"].includes(
        character?.replyLength
      )
        ? character.replyLength
        : "auto",

    appearance:
      normalizeAppearanceProfile(
        character?.appearance
      ),

    exampleMessages:
      normalizeExamples(
        character?.exampleMessages
      ),

    hasPowers:
      Boolean(
        character?.hasPowers
      ),

    powerSystem:
      typeof character?.powerSystem ===
      "string"
        ? character.powerSystem
        : "",

    combatStyle:
      typeof character?.combatStyle ===
      "string"
        ? character.combatStyle
        : "",

    abilities:
      typeof character?.abilities ===
      "string"
        ? character.abilities
        : "",

    powerLimits:
      typeof character?.powerLimits ===
      "string"
        ? character.powerLimits
        : "",

    background:
      typeof character?.background ===
      "string"
        ? character.background
        : "",

    isGroup:
      Boolean(
        character?.isGroup
      ),

    memberIds:
      Array.isArray(
        character?.memberIds
      )
        ? character.memberIds
            .map(String)
        : [],

    createdAt:
      character?.createdAt ||
      Date.now()

  };

}


characters =
  characters.map(
    normalizeCharacter
  );


function saveCharacters() {

  const snapshot =
    JSON.stringify(
      characters
    );


  setAppDataValue(

    "chatiCharacters",

    snapshot

  );


  // V4.0.5 DELETE SYNC FIX
  //
  // setAppDataValue() writes through an asynchronous IndexedDB
  // queue. Cloud sync must not read IndexedDB until that queued
  // save has completed, otherwise a recently deleted character
  // may still appear to exist.
  const storageReady =
    appDataFallbackToLocalStorage
      ? Promise.resolve()
      : appDataWriteQueue;


  Promise.resolve(
    storageReady
  )
    .then(
      () => {

        window.dispatchEvent(
          new CustomEvent(
            "chati:characterschange",
            {
              detail: {
                snapshot,
                savedAt:
                  Date.now()
              }
            }
          )
        );

      }
    )
    .catch(
      error => {

        console.warn(
          "[Chati-AI] Character save completed with a sync notification error:",
          error
        );

      }
    );

}


function getChatsKey(
  characterId
) {

  return (
    `chatiChats_${characterId}`
  );

}


function getActiveChatKey(
  characterId
) {

  return (
    `chatiActiveChat_${characterId}`
  );

}


function getOldChatKey(
  characterId
) {

  return (
    `chatiChat_${characterId}`
  );

}


function migrateOldChat(
  characterId
) {

  const newKey =
    getChatsKey(
      characterId
    );


  if (
    getAppDataValue(
      newKey
    ) !== null
  ) {

    return;

  }


  const oldRaw =
    localStorage.getItem(

      getOldChatKey(
        characterId
      )

    );


  if (!oldRaw) {

    setAppDataValue(

      newKey,

      JSON.stringify([])

    );


    return;

  }


  try {

    const oldMessages =
      JSON.parse(
        oldRaw
      );


    if (
      Array.isArray(
        oldMessages
      ) &&
      oldMessages.length
    ) {

      const migrated =
        normalizeChat({

          id:
            createChatId(),

          title:
            "Previous Chat",

          createdAt:
            oldMessages[0]
              ?.time ||
            Date.now(),

          updatedAt:
            oldMessages[
              oldMessages.length - 1
            ]?.time ||
            Date.now(),

          messages:
            oldMessages,

          memory:
            createEmptyMemory()

        });


      setAppDataValue(

        newKey,

        JSON.stringify([
          migrated
        ])

      );


      localStorage.setItem(

        getActiveChatKey(
          characterId
        ),

        migrated.id

      );

    }

    else {

      setAppDataValue(

        newKey,

        JSON.stringify([])

      );

    }


    localStorage.removeItem(

      getOldChatKey(
        characterId
      )

    );

  }

  catch (error) {

    console.error(
      "Could not migrate old chat:",
      error
    );


    setAppDataValue(

      newKey,

      JSON.stringify([])

    );

  }

}


function getCharacterChats(
  characterId
) {

  migrateOldChat(
    characterId
  );


  try {

    const raw =
      JSON.parse(

        getAppDataValue(

          getChatsKey(
            characterId
          )

        )

      ) || [];


    const normalized =
      raw
        .filter(

          chat =>
            !chat?.isPrivate

        )
        .map(
          normalizeChat
        );


    if (
      JSON.stringify(raw) !==
      JSON.stringify(normalized)
    ) {

      setAppDataValue(

        getChatsKey(
          characterId
        ),

        JSON.stringify(
          normalized
        )

      );

    }


    return normalized;

  }

  catch (error) {

    console.error(
      "Could not load chats:",
      error
    );


    return [];

  }

}


function saveCharacterChats(
  characterId,
  chats
) {

  setAppDataValue(

    getChatsKey(
      characterId
    ),

    JSON.stringify(

      chats
        .filter(

          chat =>
            !chat?.isPrivate

        )
        .map(
          normalizeChat
        )

    )

  );

}


function getTemporaryPrivateChat(
  characterId,
  chatId = null
) {

  if (
    !temporaryPrivateChat ||
    temporaryPrivateChat.characterId !==
      characterId
  ) {

    return null;

  }


  if (
    chatId &&
    temporaryPrivateChat.id !==
      chatId
  ) {

    return null;

  }


  return temporaryPrivateChat;

}


function isPrivateChat(
  characterId,
  chatId
) {

  return Boolean(
    getTemporaryPrivateChat(
      characterId,
      chatId
    )
  );

}


function isCurrentChatPrivate() {

  return Boolean(
    currentCharacter &&
    currentChatId &&
    isPrivateChat(
      currentCharacter.id,
      currentChatId
    )
  );

}


function privateChatHasUnsavedContent() {

  const chat =
    currentCharacter &&
    currentChatId

      ? getTemporaryPrivateChat(
          currentCharacter.id,
          currentChatId
        )

      : null;


  if (!chat) {

    return false;

  }


  return Boolean(
    chat.messages.length ||
    messageInput?.value?.trim() ||
    pendingAttachment
  );

}


function discardPrivateChat() {

  if (!temporaryPrivateChat) {

    return;

  }


  temporaryPrivateChat.messages
    .forEach(

      message =>
        deleteMediaForAttachment(
          message.attachment
        )

    );


  const discardedId =
    temporaryPrivateChat.id;


  const discardedOwnerId =
    temporaryPrivateChat.characterId;


  const discardedOwner =
    characters.find(
      item =>
        String(item.id) ===
          String(discardedOwnerId)
    );


  temporaryPrivateChat =
    null;


  if (
    isGroupCharacter(
      discardedOwner
    )
  ) {

    const savedResponderId =
      localStorage.getItem(
        getGroupResponderKey(
          discardedOwner.id
        )
      );


    currentGroupResponderId =
      savedResponderId ||
      null;

  }


  if (
    currentChatId ===
    discardedId
  ) {

    currentChatId =
      null;

  }


  clearPendingAttachment();


  if (messageInput) {

    messageInput.value =
      "";

    autoGrowMessageInput();

  }


  closeMemoryViewer();

  updatePrivateChatUi(
    null
  );

}


function confirmAndDiscardPrivateChat() {

  if (!isCurrentChatPrivate()) {

    return true;

  }


  const privateLabel =
    isGroupCharacter(
      currentCharacter
    )
      ? "Private Group Chat"
      : "Private Chat";


  if (
    privateChatHasUnsavedContent() &&
    !confirm(
      `This ${privateLabel} is not saved. Leaving it will permanently discard this conversation. Continue?`
    )
  ) {

    return false;

  }


  discardPrivateChat();

  return true;

}


function getStoredChat(
  characterId,
  chatId
) {

  const privateChat =
    getTemporaryPrivateChat(
      characterId,
      chatId
    );


  if (privateChat) {

    return privateChat;

  }


  return (

    getCharacterChats(
      characterId
    )
      .find(

        chat =>
          chat.id ===
          chatId

      ) ||

    null

  );

}


function getCurrentChat() {

  if (
    !currentCharacter ||
    !currentChatId
  ) {

    return null;

  }


  return getStoredChat(

    currentCharacter.id,

    currentChatId

  );

}


function mutateStoredChat(
  characterId,
  chatId,
  callback
) {

  const privateChat =
    getTemporaryPrivateChat(
      characterId,
      chatId
    );


  if (privateChat) {

    callback(
      privateChat
    );


    privateChat.updatedAt =
      Date.now();


    temporaryPrivateChat = {
      ...normalizeChat(
        privateChat
      ),
      characterId,
      isPrivate:
        true
    };


    return temporaryPrivateChat;

  }


  const chats =
    getCharacterChats(
      characterId
    );


  const index =
    chats.findIndex(

      chat =>
        chat.id ===
        chatId

    );


  if (
    index === -1
  ) {

    return null;

  }


  callback(
    chats[index]
  );


  chats[index].updatedAt =
    Date.now();


  saveCharacterChats(
    characterId,
    chats
  );


  return chats[index];

}


function updateCurrentChat(
  callback
) {

  if (
    !currentCharacter ||
    !currentChatId
  ) {

    return null;

  }


  const result =
    mutateStoredChat(

      currentCharacter.id,

      currentChatId,

      callback

    );


  renderChatHistory();


  return result;

}


function buildNewChat(
  {
    isPrivate = false,
    characterId = null,
    ownerCharacter = null
  } = {}
) {

  const now =
    Date.now();


  return {

    id:
      createChatId(),

    title:
      "New Chat",

    createdAt:
      now,

    updatedAt:
      now,

    messages:
      [],

    memory:
      createEmptyMemory(
        ownerCharacter
      ),

    isPrivate:
      Boolean(
        isPrivate
      ),

    characterId:
      isPrivate
        ? characterId
        : null

  };

}


function createNewChat(
  character,
  openImmediately = true
) {

  if (!character) {

    return null;

  }


  const chats =
    getCharacterChats(
      character.id
    );


  const chat =
    buildNewChat({
      ownerCharacter:
        character
    });


  chats.push(
    chat
  );


  saveCharacterChats(
    character.id,
    chats
  );


  localStorage.setItem(

    getActiveChatKey(
      character.id
    ),

    chat.id

  );


  if (
    openImmediately
  ) {

    openChat(
      character,
      chat.id
    );

  }


  renderChatHistory();


  return chat;

}


function createPrivateChat(
  character
) {

  if (!character) {

    return null;

  }


  temporaryPrivateChat =
    buildNewChat({
      isPrivate:
        true,
      characterId:
        character.id,
      ownerCharacter:
        character
    });


  if (
    isGroupCharacter(
      character
    )
  ) {

    const members =
      getGroupMembers(
        character
      );


    const savedResponderId =
      localStorage.getItem(
        getGroupResponderKey(
          character.id
        )
      );


    const savedResponder =
      members.find(
        member =>
          String(member.id) ===
            String(savedResponderId)
      );


    currentGroupResponderId =
      savedResponder?.id ||
      members[0]?.id ||
      null;

  }


  openChat(
    character,
    temporaryPrivateChat.id
  );


  renderChatHistory();


  return temporaryPrivateChat;

}


function setPronouns(
  value
) {

  const selected =
    [
      "N/A",
      "HE",
      "SHE",
      "THEY"
    ].includes(value)

      ? value

      : "N/A";


  characterPronouns.value =
    selected;


  pronounPicker
    .querySelectorAll(
      ".pronoun-option"
    )
    .forEach(

      button => {

        button.classList.toggle(

          "active",

          button.dataset.pronouns ===
          selected

        );

      }

    );

}


function estimateDataUrlBytes(
  dataUrl
) {

  if (
    typeof dataUrl !==
      "string"
  ) {

    return 0;

  }


  const commaIndex =
    dataUrl.indexOf(",");


  const payloadLength =
    commaIndex >= 0
      ? dataUrl.length -
        commaIndex -
        1
      : dataUrl.length;


  return Math.ceil(
    payloadLength *
    0.75
  );

}


function loadLocalImage(
  file
) {

  return new Promise(

    (
      resolve,
      reject
    ) => {

      const objectUrl =
        URL.createObjectURL(
          file
        );


      const image =
        new Image();


      image.onload =
        () => {

          URL.revokeObjectURL(
            objectUrl
          );


          resolve(
            image
          );

        };


      image.onerror =
        () => {

          URL.revokeObjectURL(
            objectUrl
          );


          reject(
            new Error(
              "Could not open that image."
            )
          );

        };


      image.src =
        objectUrl;

    }

  );

}


async function prepareLocalImage(
  file,
  {
    maxWidth = 1200,
    maxHeight = 1200,
    quality = 0.84,
    targetBytes = 700 * 1024
  } = {}
) {

  if (
    !file ||
    !String(
      file.type ||
      ""
    ).startsWith(
      "image/"
    )
  ) {

    throw new Error(
      "Please choose an image file."
    );

  }


  if (
    file.size >
    MAX_LOCAL_IMAGE_FILE_SIZE
  ) {

    throw new Error(
      "That image is too large. Choose an image under 20 MB."
    );

  }


  const image =
    await loadLocalImage(
      file
    );


  const sourceWidth =
    image.naturalWidth ||
    image.width;

  const sourceHeight =
    image.naturalHeight ||
    image.height;


  if (
    !sourceWidth ||
    !sourceHeight
  ) {

    throw new Error(
      "That image has an invalid size."
    );

  }


  let scale =
    Math.min(
      1,
      maxWidth /
        sourceWidth,
      maxHeight /
        sourceHeight
    );


  let currentQuality =
    quality;

  let result =
    "";


  for (
    let attempt = 0;
    attempt < 5;
    attempt += 1
  ) {

    const width =
      Math.max(
        1,
        Math.round(
          sourceWidth *
          scale
        )
      );

    const height =
      Math.max(
        1,
        Math.round(
          sourceHeight *
          scale
        )
      );


    const canvas =
      document.createElement(
        "canvas"
      );


    canvas.width =
      width;

    canvas.height =
      height;


    const context =
      canvas.getContext(
        "2d",
        {
          alpha:
            true
        }
      );


    if (!context) {

      throw new Error(
        "Image processing is not available in this browser."
      );

    }


    context.imageSmoothingEnabled =
      true;

    context.imageSmoothingQuality =
      "high";


    context.drawImage(
      image,
      0,
      0,
      width,
      height
    );


    result =
      canvas.toDataURL(
        "image/webp",
        currentQuality
      );


    if (
      estimateDataUrlBytes(
        result
      ) <=
      targetBytes
    ) {

      break;

    }


    currentQuality =
      Math.max(
        0.56,
        currentQuality -
        0.09
      );


    scale *=
      0.86;

  }


  if (!result) {

    throw new Error(
      "Could not process that image."
    );

  }


  return result;

}


async function applyLocalImageSelection(
  fileInput,
  targetInput,
  previewUpdater,
  options
) {

  const file =
    fileInput
      ?.files?.[0];


  if (!file) {

    return;

  }


  document.body
    .classList
    .add(
      "image-processing"
    );


  try {

    const dataUrl =
      await prepareLocalImage(
        file,
        options
      );


    targetInput.value =
      dataUrl;


    previewUpdater();

  }

  catch (
    error
  ) {

    console.error(
      "Could not use local image:",
      error
    );


    alert(
      error?.message ||
      "Could not use that image."
    );

  }

  finally {

    if (fileInput) {

      fileInput.value =
        "";

    }


    document.body
      .classList
      .remove(
        "image-processing"
      );

  }

}


function updateAvatarPreview() {

  const url =
    characterImage
      .value
      .trim();


  if (url) {

    characterAvatarPreview.src =
      url;


    characterAvatarPreview
      .classList
      .remove(
        "hidden"
      );


    characterAvatarPlaceholder
      .classList
      .add(
        "hidden"
      );

  }

  else {

    characterAvatarPreview
      .removeAttribute(
        "src"
      );


    characterAvatarPreview
      .classList
      .add(
        "hidden"
      );


    characterAvatarPlaceholder
      .classList
      .remove(
        "hidden"
      );

  }

}


function updateBackgroundPreview() {

  const url =
    characterBackground
      .value
      .trim();


  if (url) {

    backgroundPreview
      .style
      .backgroundImage =
      `url("${url.replace(
        /"/g,
        '\\"'
      )}")`;


    backgroundPreview
      .classList
      .add(
        "has-image"
      );

  }

  else {

    backgroundPreview
      .style
      .backgroundImage =
      "none";


    backgroundPreview
      .classList
      .remove(
        "has-image"
      );

  }

}


function togglePowersFields() {

  powersFields
    .classList
    .toggle(

      "hidden",

      !characterHasPowers.checked

    );

}


function createExampleEditor(
  example = {
    user: "",
    character: ""
  }
) {

  const card =
    document.createElement(
      "div"
    );


  card.className =
    "example-card";


  card.innerHTML = `
    <div class="example-card-head">
      <strong>Example</strong>

      <button
        type="button"
        class="remove-example-btn"
      >
        Remove
      </button>
    </div>

    <div class="example-grid single">

      <label>
        Character message

        <textarea
          class="example-character"
          placeholder="Something the character would say, in their own voice. **Actions** between asterisks."
        ></textarea>
      </label>

    </div>
  `;




  card
    .querySelector(
      ".example-character"
    )
    .value =
    example.character ||
    "";


  card
    .querySelector(
      ".remove-example-btn"
    )
    .addEventListener(

      "click",

      () =>
        card.remove()

    );


  exampleMessagesList
    .appendChild(
      card
    );

}


function collectExamples() {

  return [

    ...exampleMessagesList
      .querySelectorAll(
        ".example-card"
      )

  ]
    .map(

      card => ({

        user:
          "",

        character:
          card
            .querySelector(
              ".example-character"
            )
            .value
            .trim()

      })

    )
    .filter(

      example =>
        example.user ||
        example.character

    );

}


// Character voice (ElevenLabs) chosen in the editor; see character-voice.js.
function setCharacterVoiceFields(
  voiceId,
  voiceName
) {

  [
    [
      "characterVoiceId",
      voiceId
    ],
    [
      "characterVoiceName",
      voiceName
    ]
  ].forEach(
    (
      [
        id,
        value
      ]
    ) => {
      const input =
        $(id);
      if (!input) {
        return;
      }
      input.value =
        value || "";
      input.dispatchEvent(
        new Event("input")
      );
    }
  );

}


function resetCharacterForm() {

  characterForm.reset();

  setCharacterVoiceFields(
    "",
    ""
  );


  editingCharacterId =
    null;


  exampleMessagesList.innerHTML =
    "";


  setPronouns(
    "N/A"
  );


  setNoFilterToggle(
    false
  );

  setAdultToggle(
    false
  );

  characterHasPowers.checked =
    false;


  if (
    characterMaintainVisualContinuity
  ) {

    characterMaintainVisualContinuity.checked =
      true;

  }


  togglePowersFields();

  updateAvatarPreview();

  updateBackgroundPreview();


  characterFormTitle.textContent =
    "Create Character";


  characterFormSubtitle.textContent =
    "Build the personality, identity, and world of your AI.";


  saveCharacterBtn.textContent =
    "Create Character";

}


function fillCharacterForm(
  character
) {

  const normalized =
    normalizeCharacter(
      character
    );


  editingCharacterId =
    normalized.id;


  characterName.value =
    normalized.name;


  characterImage.value =
    normalized.image;


  setPronouns(
    normalized.pronouns
  );


  characterBio.value =
    normalized.bio;


  characterPersonality.value =
    normalized.personality;


  if (characterFlaws) {
    characterFlaws.value =
      normalized.flaws;
  }


  characterScenario.value =
    normalized.scenario;


  characterInstructions.value =
    normalized.instructions;


    setNoFilterToggle(
      normalized.noFilter &&
        isAdultConfirmed()
    );

    setAdultToggle(
      normalized.adultContent &&
        hasAcceptedAdultTerms()
    );

    if (characterReplyLength) {
    characterReplyLength.value =
      normalized.replyLength;
  }


  setCharacterVoiceFields(
    normalized.voiceId,
    normalized.voiceName
  );


  characterPhysicalAppearance.value =
    normalized.appearance.physical;


  characterDefaultOutfit.value =
    normalized.appearance.defaultOutfit;


  characterStartingOutfit.value =
    normalized.appearance.startingOutfit;


  characterAccessories.value =
    normalized.appearance.accessories;


  characterMaintainVisualContinuity.checked =
    normalized.appearance.maintainContinuity;


  characterBackground.value =
    normalized.background;


  characterHasPowers.checked =
    normalized.hasPowers;


  characterPowerSystem.value =
    normalized.powerSystem;


  characterCombatStyle.value =
    normalized.combatStyle;


  characterAbilities.value =
    normalized.abilities;


  characterPowerLimits.value =
    normalized.powerLimits;


  exampleMessagesList.innerHTML =
    "";


  normalized
    .exampleMessages
    .forEach(
      createExampleEditor
    );


  togglePowersFields();

  updateAvatarPreview();

  updateBackgroundPreview();


  characterFormTitle.textContent =
    `Edit ${normalized.name}`;


  characterFormSubtitle.textContent =
    "Change the character without deleting their chats or memory.";


  saveCharacterBtn.textContent =
    "Save Changes";

}


function closeNewChatMenu() {

  newChatMenu
    ?.classList
    .add(
      "hidden"
    );


  newChatBtn
    ?.setAttribute(
      "aria-expanded",
      "false"
    );

}


function toggleNewChatMenu() {

  if (
    isSending ||
    !currentCharacter
  ) {

    return;

  }


  const willOpen =
    newChatMenu
      ?.classList
      .contains(
        "hidden"
      );


  if (willOpen) {

    closeChatMenu();

    closeMessageContextMenu();

    closeMediaAttachMenu();


    newChatMenu
      ?.classList
      .remove(
        "hidden"
      );

  }

  else {

    closeNewChatMenu();

  }


  newChatBtn
    ?.setAttribute(
      "aria-expanded",
      willOpen
        ? "true"
        : "false"
    );

}


function updatePrivateChatUi(
  chat = getCurrentChat()
) {

  const active =
    Boolean(
      chat?.isPrivate &&
      currentCharacter &&
      currentChatId ===
        chat.id
    );


  const groupPrivate =
    Boolean(
      active &&
      isGroupCharacter(
        currentCharacter
      )
    );


  privateChatBadge
    ?.classList
    .toggle(
      "hidden",
      !active
    );


  if (privateChatBadgeLabel) {

    privateChatBadgeLabel.textContent =
      groupPrivate
        ? "Private Group"
        : "Private";

  }


  if (privateChatBadgeSubtitle) {

    privateChatBadgeSubtitle.textContent =
      "Not saved";

  }


  if (privateChatBadge) {

    privateChatBadge.title =
      groupPrivate
        ? "This group chat is temporary and is not saved in browser storage."
        : "This chat is temporary and is not saved in browser storage.";

  }


  chatView
    ?.classList
    .toggle(
      "private-chat-active",
      active
    );


  chatView
    ?.classList
    .toggle(
      "private-group-chat-active",
      groupPrivate
    );


  updateSidebarPrivateStatus(
    active,
    groupPrivate
  );

}


function closeSettings() {

  settingsModal
    ?.classList
    .add(
      "hidden"
    );


  settingsModal
    ?.setAttribute(
      "aria-hidden",
      "true"
    );

}


function updateSettingsCurrentEditor() {

  if (
    !settingsEditCurrentBtn ||
    !settingsEditCurrentLabel
  ) {

    return;

  }


  if (
    !currentCharacter
  ) {

    settingsEditCurrentBtn
      .classList
      .add(
        "hidden"
      );


    return;

  }


  settingsEditCurrentBtn
    .classList
    .remove(
      "hidden"
    );


  settingsEditCurrentLabel.textContent =
    isGroupCharacter(
      currentCharacter
    )
      ? "Edit current group"
      : "Edit current character";

}



function isStandaloneAppMode() {

  return (
    window.matchMedia(
      "(display-mode: standalone)"
    ).matches ||
    window.navigator.standalone === true
  );

}


function isIosDevice() {

  return /iphone|ipad|ipod/i.test(
    navigator.userAgent
  );

}


function isCodespacesHost() {

  return window.location.hostname
    .endsWith(
      ".app.github.dev"
    );

}


function wasInstallNudgeRecentlyDismissed() {

  try {

    const value =
      Number(
        localStorage.getItem(
          INSTALL_NUDGE_DISMISSED_KEY
        ) ||
        0
      );

    return (
      value > 0 &&
      Date.now() - value <
        INSTALL_NUDGE_COOLDOWN_MS
    );

  }

  catch {

    return false;

  }

}


function dismissInstallNudge() {

  installNudge
    ?.classList
    .add(
      "hidden"
    );

  try {

    localStorage.setItem(
      INSTALL_NUDGE_DISMISSED_KEY,
      String(
        Date.now()
      )
    );

  }

  catch {
    // A dismissed nudge is only a UI preference.
  }

}


function showInstallNudgeIfUseful() {

  if (
    !deferredInstallPrompt ||
    isStandaloneAppMode() ||
    wasInstallNudgeRecentlyDismissed()
  ) {

    installNudge
      ?.classList
      .add(
        "hidden"
      );

    return;

  }

  installNudge
    ?.classList
    .remove(
      "hidden"
    );

}


function setInstallHint(
  text,
  state = ""
) {

  if (
    installAppHintText
  ) {

    installAppHintText.textContent =
      text;

  }

  installAppHint
    ?.classList
    .toggle(
      "is-ready",
      state === "ready"
    );

  installAppHint
    ?.classList
    .toggle(
      "is-installed",
      state === "installed"
    );

}


function renderInstallExperience() {

  const installed =
    isStandaloneAppMode();

  const ios =
    isIosDevice();

  const codespaces =
    isCodespacesHost();


  installAppStatus
    ?.classList
    .remove(
      "is-ready",
      "is-installed"
    );


  if (
    installed
  ) {

    if (
      installAppStatus
    ) {

      installAppStatus.textContent =
        "Installed";

      installAppStatus
        .classList
        .add(
          "is-installed"
        );

    }

    if (
      installAppTitle
    ) {

      installAppTitle.textContent =
        "Chati-AI is installed";

    }

    if (
      installAppMessage
    ) {

      installAppMessage.textContent =
        "You are already running Chati-AI in standalone app mode.";

    }

    if (
      installAppBtn
    ) {

      installAppBtn.disabled =
        true;

    }

    if (
      installAppBtnLabel
    ) {

      installAppBtnLabel.textContent =
        "Installed";

    }

    setInstallHint(
      "Installed successfully. Chati-AI can launch without the normal browser chrome.",
      "installed"
    );

    installNudge
      ?.classList
      .add(
        "hidden"
      );

    return;

  }


  if (
    deferredInstallPrompt
  ) {

    if (
      installAppStatus
    ) {

      installAppStatus.textContent =
        "Ready";

      installAppStatus
        .classList
        .add(
          "is-ready"
        );

    }

    if (
      installAppTitle
    ) {

      installAppTitle.textContent =
        "Install Chati-AI on this device";

    }

    if (
      installAppMessage
    ) {

      installAppMessage.textContent =
        "Open Chati-AI in its own window and launch it directly from your device.";

    }

    if (
      installAppBtn
    ) {

      installAppBtn.disabled =
        installPromptInProgress;

    }

    if (
      installAppBtnLabel
    ) {

      installAppBtnLabel.textContent =
        installPromptInProgress
          ? "Opening…"
          : "Install";

    }

    setInstallHint(
      "Your browser reports that Chati-AI is ready to install.",
      "ready"
    );

    return;

  }


  if (
    ios
  ) {

    if (
      installAppStatus
    ) {

      installAppStatus.textContent =
        "Home Screen";

    }

    if (
      installAppTitle
    ) {

      installAppTitle.textContent =
        "Add Chati-AI to your Home Screen";

    }

    if (
      installAppMessage
    ) {

      installAppMessage.textContent =
        "On iPhone or iPad, use Safari's Share menu and choose Add to Home Screen.";

    }

    if (
      installAppBtn
    ) {

      installAppBtn.disabled =
        true;

    }

    if (
      installAppBtnLabel
    ) {

      installAppBtnLabel.textContent =
        "Use Share";

    }

    setInstallHint(
      "Safari controls iPhone and iPad installation, so Chati-AI cannot open that system prompt itself."
    );

    return;

  }


  if (
    installAppStatus
  ) {

    installAppStatus.textContent =
      codespaces
        ? "Development"
        : "Browser";

  }

  if (
    installAppTitle
  ) {

    installAppTitle.textContent =
      codespaces
        ? "Install prompt unavailable in this Codespace"
        : "Install from your browser";

  }

  if (
    installAppMessage
  ) {

    installAppMessage.textContent =
      codespaces
        ? "The private GitHub Codespaces tunnel can interfere with browser install detection. The install UI is ready for normal hosting."
        : "Chati-AI can still be installed from your browser menu even when the in-page install prompt is not exposed.";

  }

  if (
    installAppBtn
  ) {

    installAppBtn.disabled =
      true;

  }

  if (
    installAppBtnLabel
  ) {

    installAppBtnLabel.textContent =
      codespaces
        ? "Unavailable"
        : "Browser Menu";

  }

  setInstallHint(
    codespaces
      ? "Nothing is wrong with your saved characters or chats. Final install testing should be repeated after Chati-AI moves to normal HTTPS hosting."
      : "Use your browser's page/app installation menu. In Chrome: menu > Send, save and share > Install page as app."
  );

}


async function requestChatiInstall() {

  if (
    !deferredInstallPrompt ||
    installPromptInProgress
  ) {

    renderInstallExperience();
    return;

  }


  installPromptInProgress =
    true;

  renderInstallExperience();


  try {

    await deferredInstallPrompt
      .prompt();

    await deferredInstallPrompt
      .userChoice;

  }

  catch (
    error
  ) {

    console.warn(
      "Chati-AI install prompt could not open:",
      error
    );

  }

  finally {

    deferredInstallPrompt =
      null;

    installPromptInProgress =
      false;

    installNudge
      ?.classList
      .add(
        "hidden"
      );

    renderInstallExperience();

  }

}


function initializeInstallExperience() {

  renderInstallExperience();


  window.addEventListener(
    "beforeinstallprompt",
    event => {

      event.preventDefault();

      deferredInstallPrompt =
        event;

      renderInstallExperience();
      showInstallNudgeIfUseful();

    }
  );


  window.addEventListener(
    "appinstalled",
    () => {

      deferredInstallPrompt =
        null;

      installPromptInProgress =
        false;

      installNudge
        ?.classList
        .add(
          "hidden"
        );

      renderInstallExperience();

    }
  );


  window.matchMedia(
    "(display-mode: standalone)"
  )
    .addEventListener?.(
      "change",
      renderInstallExperience
    );

}

function openSettings() {

  if (
    isSending
  ) {

    return;

  }


  closeCreateChoice();
  closeMemoryViewer();
  closeAllFloatingUi();


  renderRoleplayLevelSettings();
  updateSettingsCurrentEditor();
  refreshBackupDataStatus();
  renderDuplicateCharacters();
  renderInstallExperience();


  settingsModal
    ?.classList
    .remove(
      "hidden"
    );


  settingsModal
    ?.setAttribute(
      "aria-hidden",
      "false"
    );

}


function closeAllFloatingUi() {

  closeChatMenu();

  closeNewChatMenu();

  closeMessageContextMenu();

  closeMediaAttachMenu();

}



function closeCreateChoice() {

  createChoiceModal
    ?.classList
    .add(
      "hidden"
    );


  createChoiceModal
    ?.setAttribute(
      "aria-hidden",
      "true"
    );

}


function openCreateChoice() {

  if (isSending) {

    return;

  }


  const available =
    getStandaloneCharacters();


  const canCreateGroup =
    available.length >= 2;


  if (chooseGroupBtn) {

    chooseGroupBtn.disabled =
      !canCreateGroup;

  }


  if (chooseGroupHint) {

    chooseGroupHint.textContent =
      canCreateGroup
        ? "Chat with multiple existing characters."
        : "Create at least two characters first.";

  }


  createChoiceModal
    ?.classList
    .remove(
      "hidden"
    );


  createChoiceModal
    ?.setAttribute(
      "aria-hidden",
      "false"
    );

}


function updateGroupBackgroundPreview() {

  const url =
    groupBackground
      ?.value
      ?.trim() ||
    "";


  if (!groupBackgroundPreview) {

    return;

  }


  if (url) {

    groupBackgroundPreview.style.backgroundImage =
      `url("${url.replace(/"/g, '\\"')}")`;


    groupBackgroundPreview
      .classList
      .add(
        "has-image"
      );

  }

  else {

    groupBackgroundPreview.style.backgroundImage =
      "none";


    groupBackgroundPreview
      .classList
      .remove(
        "has-image"
      );

  }

}


function updateGroupMemberCount() {

  if (!groupMemberCount) {

    return;

  }


  const count =
    selectedGroupMemberIds.size;


  groupMemberCount.textContent =
    `${count} selected`;

}


function renderGroupMemberChoices() {

  if (!groupMembersGrid) {

    return;

  }


  groupMembersGrid.innerHTML =
    "";


  const available =
    getStandaloneCharacters();


  available.forEach(

    character => {

      const button =
        document.createElement(
          "button"
        );


      button.type =
        "button";


      button.className =
        "group-member-option";


      const selected =
        selectedGroupMemberIds.has(
          String(character.id)
        );


      button.classList.toggle(
        "selected",
        selected
      );


      button.setAttribute(
        "aria-pressed",
        selected
          ? "true"
          : "false"
      );


      const avatar =
        document.createElement(
          "span"
        );


      avatar.className =
        "group-member-avatar";


      if (character.image) {

        const image =
          document.createElement(
            "img"
          );


        image.src =
          character.image;


        image.alt =
          "";


        avatar.appendChild(
          image
        );

      }

      else {

        avatar.textContent =
          getInitials(
            character.name
          );

      }


      const copy =
        document.createElement(
          "span"
        );


      copy.className =
        "group-member-copy";


      const name =
        document.createElement(
          "strong"
        );


      name.textContent =
        character.name;


      const bio =
        document.createElement(
          "small"
        );


      bio.textContent =
        character.bio ||
        "AI Character";


      copy.append(
        name,
        bio
      );


      const check =
        document.createElement(
          "span"
        );


      check.className =
        "group-member-check";


      check.innerHTML =
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 12 4 4 8-9"></path></svg>';


      button.append(
        avatar,
        copy,
        check
      );


      button.addEventListener(

        "click",

        () => {

          const key =
            String(
              character.id
            );


          if (
            selectedGroupMemberIds.has(
              key
            )
          ) {

            selectedGroupMemberIds.delete(
              key
            );

          }

          else {

            selectedGroupMemberIds.add(
              key
            );

          }


          renderGroupMemberChoices();
          updateGroupMemberCount();

        }

      );


      groupMembersGrid.appendChild(
        button
      );

    }

  );


  updateGroupMemberCount();

}


function showGroupCreateView(
  groupToEdit = null
) {

  if (isSending) {

    return;

  }


  const available =
    getStandaloneCharacters();


  if (
    available.length < 2 &&
    !groupToEdit
  ) {

    alert(
      "Create at least two characters before making a group."
    );


    return;

  }


  closeCreateChoice();
  closeMemoryViewer();
  closeAllFloatingUi();
  setSidebarViewState(
    "create"
  );


  editingGroupId =
    groupToEdit?.id ||
    null;


  editingCharacterId =
    null;


  selectedGroupMemberIds =
    new Set(
      Array.isArray(
        groupToEdit?.memberIds
      )
        ? groupToEdit.memberIds
            .map(String)
        : []
    );


  groupName.value =
    groupToEdit?.name ||
    "";


  groupBackground.value =
    groupToEdit?.background ||
    "";


  groupFormTitle.textContent =
    groupToEdit
      ? `Edit ${groupToEdit.name}`
      : "Create Group";


  groupFormSubtitle.textContent =
    groupToEdit
      ? "Change this group without deleting its chats or shared memory."
      : "Bring your existing characters into one shared conversation.";


  saveGroupBtn.textContent =
    groupToEdit
      ? "Save Changes"
      : "Create Group";


  setNoFilterToggle(
    groupToEdit?.noFilter === true &&
      isAdultConfirmed(),
    "group"
  );

  setAdultToggle(
    groupToEdit?.noFilter === true &&
      groupToEdit?.adultContent === true &&
      hasAcceptedAdultTerms(),
    "group"
  );

  updateGroupBackgroundPreview();
  renderGroupMemberChoices();


  homeView.classList.add(
    "hidden"
  );


  createView.classList.add(
    "hidden"
  );


  chatView.classList.add(
    "hidden"
  );


  groupCreateView.classList.remove(
    "hidden"
  );


  document
    .querySelector(
      ".main-content"
    )
    .scrollTop = 0;


  syncMobileShellState();

}


function renderGroupResponderBar() {

  if (
    !groupResponderBar ||
    !groupResponderOptions
  ) {

    return;

  }


  const isGroup =
    isGroupCharacter(
      currentCharacter
    );


  groupResponderBar
    .classList
    .toggle(
      "hidden",
      !isGroup
    );


  groupResponderOptions.innerHTML =
    "";


  if (!isGroup) {

    currentGroupResponderId =
      null;


    return;

  }


  const members =
    getGroupMembers(
      currentCharacter
    );


  const saved =
    localStorage.getItem(
      getGroupResponderKey(
        currentCharacter.id
      )
    );


  const currentResponderIsValid =
    members.some(
      member =>
        String(member.id) ===
          String(currentGroupResponderId)
    );


  const savedResponderIsValid =
    members.some(
      member =>
        String(member.id) ===
          String(saved)
    );


  if (
    !isCurrentChatPrivate() &&
    savedResponderIsValid
  ) {

    currentGroupResponderId =
      saved;

  }

  else if (
    isCurrentChatPrivate() &&
    !currentResponderIsValid &&
    savedResponderIsValid
  ) {

    currentGroupResponderId =
      saved;

  }


  const selected =
    getSelectedGroupResponder();


  if (selected) {

    currentGroupResponderId =
      selected.id;

  }


  members.forEach(

    member => {

      const button =
        document.createElement(
          "button"
        );


      button.type =
        "button";


      button.className =
        "group-responder-option";


      button.classList.toggle(
        "active",
        String(member.id) ===
          String(currentGroupResponderId)
      );


      button.disabled =
        isSending;


      button.title =
        `Have ${member.name} respond`;


      const avatar =
        document.createElement(
          "span"
        );


      avatar.className =
        "group-responder-avatar";


      if (member.image) {

        const image =
          document.createElement(
            "img"
          );


        image.src =
          member.image;


        image.alt =
          "";


        avatar.appendChild(
          image
        );

      }

      else {

        avatar.textContent =
          getInitials(
            member.name
          );

      }


      const name =
        document.createElement(
          "span"
        );


      name.className =
        "group-responder-name";


      name.textContent =
        member.name;


      button.append(
        avatar,
        name
      );


      button.addEventListener(

        "click",

        () => {

          if (isSending) {

            return;

          }


          const hasDraft =
            Boolean(
              messageInput?.value?.trim() ||
              pendingAttachment
            );


          const activeChat =
            currentChatId
              ? getStoredChat(
                  currentCharacter.id,
                  currentChatId
                )
              : null;


          const hasConversationContext =
            Boolean(
              activeChat &&
              getActiveMessages(
                activeChat
              ).length
            );


          currentGroupResponderId =
            member.id;


          if (
            !isCurrentChatPrivate()
          ) {

            localStorage.setItem(
              getGroupResponderKey(
                currentCharacter.id
              ),
              String(member.id)
            );

          }


          renderGroupResponderBar();


          if (
            !hasDraft &&
            hasConversationContext
          ) {

            void continueGroupConversationAs(
              member
            );

          }

        }

      );


      groupResponderOptions.appendChild(
        button
      );

    }

  );

}


function updateGroupChatUi() {

  const active =
    isGroupCharacter(
      currentCharacter
    );


  if (newPrivateChatBtn) {

    newPrivateChatBtn
      .classList
      .remove(
        "hidden"
      );

  }


  if (privateChatOptionTitle) {

    privateChatOptionTitle.textContent =
      active
        ? "Private Group Chat"
        : "Private Chat";

  }


  if (privateChatOptionSubtitle) {

    privateChatOptionSubtitle.textContent =
      active
        ? "Shared session · not saved"
        : "Not saved on this device";

  }


  if (editCharacterMenuBtn) {

    editCharacterMenuBtn.textContent =
      active
        ? "Edit Group"
        : "Edit Character";

  }


  if (deleteEntityLabel) {

    deleteEntityLabel.textContent =
      active
        ? "Delete Group"
        : "Delete Character";

  }


  if (deleteEntityBtn) {

    deleteEntityBtn.setAttribute(
      "aria-label",
      active
        ? "Delete group"
        : "Delete character"
    );

  }


  renderGroupResponderBar();

}


function showCreateView(
  characterToEdit = null
) {

  if (isSending) {

    return;

  }


  closeCreateChoice();
  closeMemoryViewer();

  closeAllFloatingUi();

  setSidebarViewState(
    "create"
  );


  editingGroupId =
    null;


  if (
    characterToEdit
  ) {

    fillCharacterForm(
      characterToEdit
    );

  }

  else {

    resetCharacterForm();

  }


  homeView
    .classList
    .add(
      "hidden"
    );


  chatView
    .classList
    .add(
      "hidden"
    );


  groupCreateView
    ?.classList
    .add(
      "hidden"
    );


  createView
    .classList
    .remove(
      "hidden"
    );


  document
    .querySelector(
      ".main-content"
    )
    .scrollTop =
    0;


  syncMobileShellState();

}


function showHomeView() {

  if (isSending) {

    return;

  }


  closeMemoryViewer();

  closeAllFloatingUi();

  setSidebarViewState(
    "chats"
  );


  homeView
    .classList
    .remove(
      "hidden"
    );


  createView
    .classList
    .add(
      "hidden"
    );


  groupCreateView
    ?.classList
    .add(
      "hidden"
    );


  chatView
    .classList
    .add(
      "hidden"
    );


  renderCharacters();
  renderGroups();

  renderChatHistory();


  syncMobileShellState();

}


function readFileAsDataUrl(
  file
) {

  return new Promise(

    (
      resolve,
      reject
    ) => {

      const reader =
        new FileReader();


      reader.onload =
        () =>
          resolve(
            String(
              reader.result
            )
          );


      reader.onerror =
        () =>
          reject(
            reader.error ||
            new Error(
              "Could not read media file."
            )
          );


      reader.readAsDataURL(
        file
      );

    }

  );

}


function loadImageFromDataUrl(
  dataUrl
) {

  return new Promise(

    (
      resolve,
      reject
    ) => {

      const image =
        new Image();


      image.onload =
        () =>
          resolve(
            image
          );


      image.onerror =
        () =>
          reject(
            new Error(
              "Could not decode image."
            )
          );


      image.src =
        dataUrl;

    }

  );

}


async function compressImageFile(
  file
) {

  const originalDataUrl =
    await readFileAsDataUrl(
      file
    );


  const image =
    await loadImageFromDataUrl(
      originalDataUrl
    );


  const ratio =
    Math.min(

      MAX_ATTACHMENT_DIMENSION /
        image.width,

      MAX_ATTACHMENT_DIMENSION /
        image.height,

      1

    );


  const canvas =
    document.createElement(
      "canvas"
    );


  canvas.width =
    Math.max(
      1,
      Math.round(
        image.width *
        ratio
      )
    );


  canvas.height =
    Math.max(
      1,
      Math.round(
        image.height *
        ratio
      )
    );


  const context =
    canvas.getContext(
      "2d"
    );


  if (!context) {

    throw new Error(
      "Canvas is not available."
    );

  }


  context.drawImage(

    image,

    0,
    0,

    canvas.width,
    canvas.height

  );


  return canvas.toDataURL(
    "image/jpeg",
    0.8
  );

}


function openMediaDatabase() {

  return openChatiDatabase();

}


function isPrivateMediaId(
  mediaId
) {

  return (
    typeof mediaId ===
      "string" &&
    mediaId.startsWith(
      "private_media_"
    )
  );

}


async function putMediaBlob(
  mediaId,
  blob
) {

  if (
    isPrivateMediaId(
      mediaId
    )
  ) {

    privateMediaStore.set(
      mediaId,
      blob
    );

    return;

  }


  const database =
    await openMediaDatabase();


  return new Promise(

    (
      resolve,
      reject
    ) => {

      const transaction =
        database.transaction(
          MEDIA_DB_STORE,
          "readwrite"
        );


      transaction
        .objectStore(
          MEDIA_DB_STORE
        )
        .put(
          blob,
          mediaId
        );


      transaction.oncomplete =
        () => {

          database.close();

          resolve();

        };


      transaction.onerror =
        () => {

          database.close();

          reject(
            transaction.error ||
            new Error(
              "Could not save media."
            )
          );

        };

    }

  );

}


async function getMediaBlob(
  mediaId
) {

  if (!mediaId) {

    return null;

  }


  if (
    isPrivateMediaId(
      mediaId
    )
  ) {

    return (
      privateMediaStore.get(
        mediaId
      ) ||
      null
    );

  }


  const database =
    await openMediaDatabase();


  return new Promise(

    (
      resolve,
      reject
    ) => {

      const transaction =
        database.transaction(
          MEDIA_DB_STORE,
          "readonly"
        );


      const request =
        transaction
          .objectStore(
            MEDIA_DB_STORE
          )
          .get(
            mediaId
          );


      request.onsuccess =
        () => {

          database.close();

          resolve(
            request.result ||
            null
          );

        };


      request.onerror =
        () => {

          database.close();

          reject(
            request.error ||
            new Error(
              "Could not load media."
            )
          );

        };

    }

  );

}


async function deleteMediaBlob(
  mediaId
) {

  if (!mediaId) {

    return;

  }


  if (
    isPrivateMediaId(
      mediaId
    )
  ) {

    privateMediaStore.delete(
      mediaId
    );

    return;

  }


  try {

    const database =
      await openMediaDatabase();


    await new Promise(

      (
        resolve,
        reject
      ) => {

        const transaction =
          database.transaction(
            MEDIA_DB_STORE,
            "readwrite"
          );


        transaction
          .objectStore(
            MEDIA_DB_STORE
          )
          .delete(
            mediaId
          );


        transaction.oncomplete =
          resolve;


        transaction.onerror =
          () =>
            reject(
              transaction.error ||
              new Error(
                "Could not delete media."
              )
            );

      }

    );


    database.close();

  }

  catch (error) {

    console.warn(
      "Could not remove stored media:",
      error
    );

  }

}


function deleteMediaForAttachment(
  attachment
) {

  const normalized =
    normalizeAttachment(
      attachment
    );


  if (
    normalized?.mediaId
  ) {

    deleteMediaBlob(
      normalized.mediaId
    );

  }

}


function getMediaDuration(
  file,
  kind
) {

  return new Promise(

    (
      resolve,
      reject
    ) => {

      const element =
        document.createElement(
          kind ===
          "video"

            ? "video"

            : "audio"
        );


      const url =
        URL.createObjectURL(
          file
        );


      let finished =
        false;


      const cleanup =
        () => {

          if (finished) {

            return;

          }


          finished =
            true;


          clearTimeout(
            timeoutId
          );


          element.onloadedmetadata =
            null;

          element.onerror =
            null;


          try {

            element.pause();

          }

          catch {
            // ignore
          }


          element.removeAttribute(
            "src"
          );


          URL.revokeObjectURL(
            url
          );

        };


      const fail =
        message => {

          if (finished) {

            return;

          }


          cleanup();


          reject(
            new Error(
              message
            )
          );

        };


      const timeoutId =
        setTimeout(

          () =>
            fail(
              `Could not read ${kind} metadata.`
            ),

          12000

        );


      element.preload =
        "metadata";


      if (
        kind ===
        "video"
      ) {

        element.muted =
          true;

        element.playsInline =
          true;

      }


      element.onloadedmetadata =
        () => {

          if (finished) {

            return;

          }


          const duration =
            Number(
              element.duration
            );


          if (
            Number.isFinite(
              duration
            ) &&
            duration >= 0
          ) {

            cleanup();

            resolve(
              duration
            );

            return;

          }


          fail(
            `Could not read ${kind} duration.`
          );

        };


      element.onerror =
        () =>
          fail(
            `This ${kind} format could not be decoded by the browser.`
          );


      element.src =
        url;


      try {

        element.load();

      }

      catch {
        // assigning src is enough in browsers where load() is restricted
      }

    }

  );

}


function seekVideo(
  video,
  time
) {

  return new Promise(

    (
      resolve,
      reject
    ) => {

      const targetTime =
        Math.max(
          0,
          Number(
            time
          ) || 0
        );


      if (
        Math.abs(
          video.currentTime -
          targetTime
        ) < 0.02 &&
        video.readyState >= 2
      ) {

        resolve();

        return;

      }


      let settled =
        false;


      const cleanup =
        () => {

          video.removeEventListener(
            "seeked",
            onSeeked
          );


          clearTimeout(
            timeoutId
          );

        };


      const finish =
        () => {

          if (settled) {

            return;

          }


          settled =
            true;

          cleanup();

          resolve();

        };


      const fail =
        () => {

          if (settled) {

            return;

          }


          settled =
            true;

          cleanup();

          reject(
            new Error(
              "Video seek timed out."
            )
          );

        };


      const onSeeked =
        () =>
          finish();


      video.addEventListener(
        "seeked",
        onSeeked,
        {
          once:
            true
        }
      );


      const timeoutId =
        setTimeout(
          fail,
          5000
        );


      try {

        video.currentTime =
          targetTime;

      }

      catch {

        fail();

      }

    }

  );

}


async function makeVideoThumbnail(
  file
) {

  try {

    const frames =
      await extractVideoFrames(
        file,
        null,
        1
      );


    return (
      frames[0] ||
      ""
    );

  }

  catch (error) {

    console.warn(
      "Video thumbnail skipped:",
      error
    );


    return "";

  }

}


async function extractVideoFrames(
  blob,
  knownDuration = null,
  count = VIDEO_FRAME_COUNT
) {

  const url =
    URL.createObjectURL(
      blob
    );


  const video =
    document.createElement(
      "video"
    );


  video.preload =
    "auto";

  video.muted =
    true;

  video.playsInline =
    true;

  video.src =
    url;


  try {

    await new Promise(

      (
        resolve,
        reject
      ) => {

        let settled =
          false;


        const cleanup =
          () => {

            clearTimeout(
              timeoutId
            );


            video.removeEventListener(
              "loadeddata",
              onReady
            );


            video.removeEventListener(
              "canplay",
              onReady
            );


            video.removeEventListener(
              "error",
              onError
            );

          };


        const finish =
          () => {

            if (settled) {

              return;

            }


            settled =
              true;

            cleanup();

            resolve();

          };


        const fail =
          () => {

            if (settled) {

              return;

            }


            settled =
              true;

            cleanup();

            reject(
              new Error(
                "Could not decode enough video data to read frames."
              )
            );

          };


        const onReady =
          () => {

            if (
              video.videoWidth > 0 &&
              video.videoHeight > 0 &&
              video.readyState >= 2
            ) {

              finish();

            }

          };


        const onError =
          () =>
            fail();


        const timeoutId =
          setTimeout(
            fail,
            12000
          );


        video.addEventListener(
          "loadeddata",
          onReady
        );


        video.addEventListener(
          "canplay",
          onReady
        );


        video.addEventListener(
          "error",
          onError
        );


        if (
          video.readyState >= 2 &&
          video.videoWidth > 0 &&
          video.videoHeight > 0
        ) {

          finish();

          return;

        }


        try {

          video.load();

        }

        catch {
          // assigning src is enough in browsers where load() is restricted
        }

      }

    );


    const duration =
      Number.isFinite(
        knownDuration
      )
        ? knownDuration
        : video.duration;


    if (
      !Number.isFinite(
        duration
      ) ||
      duration < 0
    ) {

      throw new Error(
        "Video duration is unavailable."
      );

    }


    const safeCount =
      Math.max(
        1,
        Math.min(
          count,
          8
        )
      );


    const frames =
      [];


    for (
      let index = 0;
      index < safeCount;
      index += 1
    ) {

      const fraction =
        safeCount === 1
          ? 0.18
          : 0.06 +
            0.88 *
            index /
            (
              safeCount -
              1
            );


      const time =
        Math.min(
          Math.max(
            duration *
            fraction,
            0
          ),
          Math.max(
            duration -
            0.05,
            0
          )
        );


      try {

        await seekVideo(
          video,
          time
        );

      }

      catch (error) {

        console.warn(
          `Skipping video frame ${index + 1}:`,
          error
        );


        continue;

      }


      if (
        video.videoWidth <= 0 ||
        video.videoHeight <= 0 ||
        video.readyState < 2
      ) {

        continue;

      }


      const scale =
        Math.min(
          768 /
          video.videoWidth,
          768 /
          video.videoHeight,
          1
        );


      const canvas =
        document.createElement(
          "canvas"
        );


      canvas.width =
        Math.max(
          1,
          Math.round(
            video.videoWidth *
            scale
          )
        );


      canvas.height =
        Math.max(
          1,
          Math.round(
            video.videoHeight *
            scale
          )
        );


      const context =
        canvas.getContext(
          "2d"
        );


      if (!context) {

        continue;

      }


      try {

        context.drawImage(
          video,
          0,
          0,
          canvas.width,
          canvas.height
        );


        frames.push(
          canvas.toDataURL(
            "image/jpeg",
            0.7
          )
        );

      }

      catch (error) {

        console.warn(
          `Could not capture video frame ${index + 1}:`,
          error
        );

      }

    }


    return frames;

  }

  finally {

    try {

      video.pause();

    }

    catch {
      // ignore
    }


    video.removeAttribute(
      "src"
    );


    URL.revokeObjectURL(
      url
    );

  }

}





function formatDuration(
  seconds
) {

  if (
    !Number.isFinite(
      seconds
    )
  ) {

    return "";

  }


  const rounded =
    Math.max(
      0,
      Math.round(
        seconds
      )
    );


  return (
    `${Math.floor(
      rounded /
      60
    )}:${String(
      rounded %
      60
    ).padStart(
      2,
      "0"
    )}`
  );

}


function closeMediaAttachMenu() {

  mediaAttachMenu
    ?.classList
    .add(
      "hidden"
    );


  mediaMenuBtn
    ?.setAttribute(
      "aria-expanded",
      "false"
    );

}


function toggleMediaAttachMenu() {

  if (isSending) {

    return;

  }


  const willOpen =
    mediaAttachMenu
      ?.classList
      .contains(
        "hidden"
      );


  if (willOpen) {

    mediaAttachMenu
      ?.classList
      .remove(
        "hidden"
      );

  }

  else {

    closeMediaAttachMenu();

  }


  mediaMenuBtn
    ?.setAttribute(
      "aria-expanded",
      willOpen
        ? "true"
        : "false"
    );

}


function revokePendingPreviewUrl() {

  if (
    pendingPreviewObjectUrl
  ) {

    URL.revokeObjectURL(
      pendingPreviewObjectUrl
    );

    pendingPreviewObjectUrl =
      null;

  }

}


function clearPendingAttachment(
  {
    deleteStored = true
  } = {}
) {

  const old =
    pendingAttachment;


  pendingAttachment =
    null;


  closeMediaAttachMenu();

  revokePendingPreviewUrl();

  removePreviewSoundChip();


  if (
    deleteStored &&
    old?.mediaId
  ) {

    deleteMediaBlob(
      old.mediaId
    );

  }


  for (
    const input of [
      imageInput,
      audioInput,
      videoInput
    ]
  ) {

    if (input) {

      input.value =
        "";

    }

  }


  if (attachmentNote) {

    attachmentNote.value =
      "";

  }


  attachmentPreviewImage
    ?.removeAttribute(
      "src"
    );


  if (
    attachmentPreviewAudio
  ) {

    attachmentPreviewAudio.pause();

    attachmentPreviewAudio
      .removeAttribute(
        "src"
      );

  }


  if (
    attachmentPreviewVideo
  ) {

    attachmentPreviewVideo.pause();

    attachmentPreviewVideo
      .removeAttribute(
        "src"
      );

    attachmentPreviewVideo
      .removeAttribute(
        "poster"
      );

  }


  attachmentPreviewImage
    ?.classList
    .add(
      "hidden"
    );

  attachmentPreviewAudio
    ?.classList
    .add(
      "hidden"
    );

  attachmentPreviewVideo
    ?.classList
    .add(
      "hidden"
    );

  attachmentPreviewIcon
    ?.classList
    .add(
      "hidden"
    );

  attachmentPreview
    ?.classList
    .add(
      "hidden"
    );

}


function showPendingAttachment(
  attachment,
  blob = null
) {

  pendingAttachment =
    attachment;


  attachmentNote.value =
    attachment.note ||
    "";


  attachmentPreviewImage
    ?.classList
    .add(
      "hidden"
    );

  attachmentPreviewAudio
    ?.classList
    .add(
      "hidden"
    );

  attachmentPreviewVideo
    ?.classList
    .add(
      "hidden"
    );

  attachmentPreviewIcon
    ?.classList
    .add(
      "hidden"
    );


  revokePendingPreviewUrl();

  removePreviewSoundChip();


  if (
    attachment.type ===
    "image"
  ) {

    attachmentPreviewImage.src =
      attachment.dataUrl;

    attachmentPreviewImage
      .classList
      .remove(
        "hidden"
      );

  }

  else if (
    attachment.type ===
    "audio"
  ) {

    // Same play button the chat shows, instead of the browser's player.
    const chip =
      createSoundChip(
        attachment
      );

    chip.classList.add(
      "compact"
    );

    attachmentPreviewAudio
      ?.parentElement
      ?.appendChild(
        chip
      );

  }


  else if (
    attachment.type ===
    "video"
  ) {

    if (
      blob &&
      attachmentPreviewVideo
    ) {

      pendingPreviewObjectUrl =
        URL.createObjectURL(
          blob
        );

      attachmentPreviewVideo.src =
        pendingPreviewObjectUrl;


      if (
        attachment.thumbnailDataUrl
      ) {

        attachmentPreviewVideo.poster =
          attachment.thumbnailDataUrl;

      }


      attachmentPreviewVideo
        .classList
        .remove(
          "hidden"
        );

    }

  }


  attachmentPreviewTitle.textContent =
    attachment.type ===
    "image"

      ? "Photo reference"

      : attachment.type ===
        "audio"

        ? (window.ChatiI18n?.t?.("Sound") ?? "Sound")

        : "Video reference";


  attachmentPreviewSubtitle.textContent =
    [
      attachment.type === "audio"
        ? ""
        : attachment.name,
      formatDuration(
        attachment.duration
      )
    ]
      .filter(Boolean)
      .join(
        " • "
      );


  attachmentPreview
    .classList
    .remove(
      "hidden"
    );

}


function fileLooksLikeType(
  file,
  kind
) {

  const mime =
    String(
      file?.type ||
      ""
    )
      .toLowerCase();


  if (
    mime.startsWith(
      `${kind}/`
    )
  ) {

    return true;

  }


  const name =
    String(
      file?.name ||
      ""
    )
      .toLowerCase();


  const extensions =
    kind ===
    "video"

      ? [
          ".mp4",
          ".mov",
          ".m4v",
          ".webm",
          ".mpeg",
          ".mpg"
        ]

      : kind ===
        "audio"

        ? [
            ".mp3",
            ".m4a",
            ".wav",
            ".aac",
            ".ogg",
            ".webm",
            ".flac",
            ".mp4"
          ]

        : [
            ".jpg",
            ".jpeg",
            ".png",
            ".webp",
            ".gif",
            ".heic",
            ".heif"
          ];


  return extensions.some(
    extension =>
      name.endsWith(
        extension
      )
  );

}


async function selectImageFile(
  file
) {

  if (
    !fileLooksLikeType(
      file,
      "image"
    )
  ) {

    throw new Error(
      "Please choose an image file."
    );

  }


  if (
    file.size >
    MAX_ATTACHMENT_FILE_SIZE
  ) {

    throw new Error(
      "Please keep the original image under 5MB."
    );

  }


  const dataUrl =
    await compressImageFile(
      file
    );


  clearPendingAttachment();


  showPendingAttachment({

    type:
      "image",

    dataUrl,

    note:
      "",

    mimeType:
      "image/jpeg",

    name:
      file.name ||
      "battle-reference.jpg",

    duration:
      null

  });

}


// Decodes any sound the browser can play (an audio file, or the soundtrack
// of a video such as a saved TikTok) into a small mono WAV, keeping at most
// maxSeconds. WAV is what the server's audio model understands directly.
async function soundToWav(
  file,
  maxSeconds = MAX_AUDIO_DURATION
) {

  const AudioCtx =
    window.AudioContext ||
    window.webkitAudioContext;

  if (
    !AudioCtx ||
    typeof OfflineAudioContext === "undefined"
  ) {
    return null;
  }

  const context =
    new AudioCtx();

  try {

    const bytes =
      await file.arrayBuffer();

    // Old Safari only supports the callback form of decodeAudioData.
    const decoded =
      await new Promise(
        (resolve, reject) => {
          const result =
            context.decodeAudioData(
              bytes,
              resolve,
              reject
            );
          result?.then?.(resolve, reject);
        }
      );

    if (!decoded?.duration) {
      return null;
    }

    const rate = 16000;

    const seconds =
      Math.min(
        decoded.duration,
        maxSeconds
      );

    const offline =
      new OfflineAudioContext(
        1,
        Math.max(1, Math.ceil(seconds * rate)),
        rate
      );

    const source =
      offline.createBufferSource();

    source.buffer = decoded;
    source.connect(offline.destination);
    source.start();

    const samples =
      (await offline.startRendering())
        .getChannelData(0);

    const buffer =
      new ArrayBuffer(44 + samples.length * 2);

    const view =
      new DataView(buffer);

    const write = (offset, text) =>
      [...text].forEach((char, index) =>
        view.setUint8(offset + index, char.charCodeAt(0))
      );

    write(0, "RIFF");
    view.setUint32(4, 36 + samples.length * 2, true);
    write(8, "WAVE");
    write(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, rate, true);
    view.setUint32(28, rate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    write(36, "data");
    view.setUint32(40, samples.length * 2, true);

    for (let index = 0; index < samples.length; index += 1) {
      const value = Math.max(-1, Math.min(1, samples[index]));
      view.setInt16(44 + index * 2, value < 0 ? value * 0x8000 : value * 0x7fff, true);
    }

    return {
      blob: new Blob([buffer], { type: "audio/wav" }),
      seconds,
      mimeType: "audio/wav"
    };

  }

  finally {

    context.close?.();

  }

}


function removePreviewSoundChip() {

  document
    .querySelectorAll(
      ".attachment-preview-visual .sound-chip"
    )
    .forEach(chip => {
      chip.dispatchEvent(new Event("chip-stop"));
      chip.remove();
    });

}


// Small "play the sound" button for audio sent in a chat message.
let playingSoundChip = null;

function createSoundChip(
  attachmentData
) {

  const button =
    document.createElement(
      "button"
    );

  button.type = "button";
  button.className = "sound-chip";

  const label =
    window.ChatiI18n?.t?.("Play sound") ??
    "Play sound";

  button.setAttribute("aria-label", label);
  button.title = label;

  button.innerHTML =
    '<span class="sound-chip-icon" aria-hidden="true">' +
      '<svg class="sound-chip-play" viewBox="0 0 24 24"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.2-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>' +
      '<svg class="sound-chip-pause" viewBox="0 0 24 24"><rect x="6.5" y="5" width="4" height="14" rx="1.2"/><rect x="13.5" y="5" width="4" height="14" rx="1.2"/></svg>' +
    "</span>" +
    '<span class="sound-chip-wave" aria-hidden="true">' +
      "<i></i><i></i><i></i><i></i><i></i><i></i><i></i>" +
    "</span>" +
    '<span class="sound-chip-time"></span>';

  const time =
    button.querySelector(
      ".sound-chip-time"
    );

  time.textContent =
    formatDuration(
      attachmentData.duration
    ) || "";

  let audio = null;
  let url = "";

  const stop = () => {
    audio?.pause();
    button.classList.remove("playing");
    if (playingSoundChip === stop) playingSoundChip = null;
  };

  button.addEventListener("chip-stop", () => {
    stop();
    if (url) URL.revokeObjectURL(url);
  });

  button.addEventListener(
    "click",
    async event => {

      event.stopPropagation();

      if (button.classList.contains("playing")) {
        stop();
        return;
      }

      if (!audio) {

        const blob =
          await getMediaBlob(
            attachmentData.mediaId
          ).catch(() => null);

        if (!blob) {
          button.classList.add("unavailable");
          time.textContent =
            window.ChatiI18n?.t?.("Unavailable") ??
            "Unavailable";
          return;
        }

        url = URL.createObjectURL(blob);
        audio = new Audio(url);
        audio.addEventListener("ended", stop);
        audio.addEventListener("pause", () => button.classList.remove("playing"));

      }

      playingSoundChip?.();
      window.ChatiVoice?.stop?.();
      playingSoundChip = stop;

      button.classList.add("playing");

      audio.currentTime = 0;
      audio.play().catch(stop);

    }
  );

  return button;

}


async function selectAudioFile(
  file
) {

  const isVideo =
    fileLooksLikeType(
      file,
      "video"
    ) &&
    !String(file.type || "").startsWith("audio/");

  if (
    !isVideo &&
    !fileLooksLikeType(
      file,
      "audio"
    )
  ) {

    throw new Error(
      "Please choose an audio file."
    );

  }


  if (
    file.size >
    (isVideo
      ? MAX_VIDEO_FILE_SIZE
      : MAX_AUDIO_FILE_SIZE)
  ) {

    throw new Error(
      isVideo
        ? "Please keep video files under 25MB."
        : "Please keep audio files under 15MB."
    );

  }


  // Picking can take a moment on phones (iOS copies the file first), so say
  // something is happening.
  window.ChatiToast?.(
    window.ChatiI18n?.t?.("Preparing the sound…") ??
      "Preparing the sound…",
    "info"
  );


  // Keep only the sound, as WAV, so it can be heard in the scene. Long clips
  // are cut to the first minute instead of being refused.
  let sound =
    null;

  try {

    sound =
      await soundToWav(
        file
      );

  }

  catch (error) {

    console.warn(
      "Could not convert the sound to WAV:",
      error
    );

  }


  if (!sound) {

    // A video whose sound this browser can't convert (iPhone .mov) still
    // goes as a sound: the same file, labelled as audio/mp4. It plays as
    // sound only and the server listens to its soundtrack; it is never
    // shown as a video.
    if (isVideo) {

      const duration =
        await getMediaDuration(
          file,
          "video"
        ).catch(() => 0);

      // Can't be cut here; the 25MB video limit above keeps it reasonable.
      sound = {
        blob: new Blob([file], { type: "audio/mp4" }),
        seconds: duration || null,
        mimeType: "audio/mp4"
      };

    }

  }


  if (!sound) {

    const duration =
      await getMediaDuration(
        file,
        "audio"
      );

    if (
      duration >
      MAX_AUDIO_DURATION +
      0.25
    ) {

      throw new Error(
        "Audio can be up to 60 seconds long."
      );

    }

    sound = {
      blob: file,
      seconds: duration,
      mimeType:
        file.type ||
        "audio/mpeg"
    };

  }


  clearPendingAttachment();


  const mediaId =
    uid(
      isCurrentChatPrivate()
        ? "private_media_audio"
        : "media_audio"
    );


  await putMediaBlob(
    mediaId,
    sound.blob
  );


  const baseName =
    String(
      file.name ||
      "scene-audio"
    )
      .replace(/\.[a-z0-9]+$/i, "");


  showPendingAttachment(

    {
      type:
        "audio",

      mediaId,

      note:
        "",

      mimeType:
        sound.mimeType,

      name:
        sound.mimeType === "audio/wav"
          ? baseName + ".wav"
          : sound.mimeType === "audio/mp4"
            ? baseName + ".mp4"
            : file.name || "scene-audio",

      duration:
        sound.seconds
    },

    sound.blob

  );

}


async function selectVideoFile(
  file
) {

  if (
    !fileLooksLikeType(
      file,
      "video"
    )
  ) {

    throw new Error(
      "Please choose a video file."
    );

  }


  if (
    file.size >
    MAX_VIDEO_FILE_SIZE
  ) {

    throw new Error(
      "Please keep video files under 25MB."
    );

  }


  const duration =
    await getMediaDuration(
      file,
      "video"
    );


  if (
    duration >
    MAX_VIDEO_DURATION +
    0.25
  ) {

    throw new Error(
      "Videos can be up to 30 seconds long in Battle Media V1."
    );

  }


  clearPendingAttachment();


  const mediaId =
    uid(
      isCurrentChatPrivate()
        ? "private_media_video"
        : "media_video"
    );


  await putMediaBlob(
    mediaId,
    file
  );


  const attachment = {

    type:
      "video",

    mediaId,

    note:
      "",

    mimeType:
      file.type ||
      "video/mp4",

    name:
      file.name ||
      "scene-video",

    duration,

    thumbnailDataUrl:
      ""

  };


  showPendingAttachment(
    attachment,
    file
  );


  makeVideoThumbnail(
    file
  )
    .then(
      thumbnailDataUrl => {

        if (
          !thumbnailDataUrl ||
          pendingAttachment?.mediaId !==
          mediaId
        ) {

          return;

        }


        pendingAttachment.thumbnailDataUrl =
          thumbnailDataUrl;


        if (
          attachmentPreviewVideo
        ) {

          attachmentPreviewVideo.poster =
            thumbnailDataUrl;

        }

      }
    )
    .catch(
      error => {

        console.warn(
          "Video thumbnail generation failed:",
          error
        );

      }
    );

}


mediaMenuBtn?.addEventListener(

  "click",

  event => {

    event.stopPropagation();

    toggleMediaAttachMenu();

  }

);


attachPhotoOption?.addEventListener(

  "click",

  () => {

    closeMediaAttachMenu();

    imageInput?.click();

  }

);


attachAudioOption?.addEventListener(

  "click",

  () => {

    closeMediaAttachMenu();

    audioInput?.click();

  }

);


attachVideoOption?.addEventListener(

  "click",

  () => {

    closeMediaAttachMenu();

    videoInput?.click();

  }

);


removeAttachmentBtn?.addEventListener(

  "click",

  () =>
    clearPendingAttachment()

);


imageInput?.addEventListener(

  "change",

  async event => {

    const file =
      event.target.files?.[0];


    if (!file) {

      return;

    }


    try {

      await selectImageFile(
        file
      );

    }

    catch (error) {

      console.error(
        "Image attachment error:",
        error
      );


      alert(
        error.message ||
        "Could not process that image."
      );


      clearPendingAttachment();

    }

  }

);


audioInput?.addEventListener(

  "change",

  async event => {

    const file =
      event.target.files?.[0];


    if (!file) {

      return;

    }


    try {

      await selectAudioFile(
        file
      );

    }

    catch (error) {

      console.error(
        "Audio attachment error:",
        error
      );


      alert(
        error.message ||
        "Could not process that audio file."
      );


      clearPendingAttachment();

    }

  }

);


videoInput?.addEventListener(

  "change",

  async event => {

    const file =
      event.target.files?.[0];


    if (!file) {

      return;

    }


    try {

      await selectVideoFile(
        file
      );

    }

    catch (error) {

      console.error(
        "Video attachment error:",
        error
      );


      alert(
        error.message ||
        "Could not process that video file."
      );


      clearPendingAttachment();

    }

  }

);


async function hydrateAttachmentForApi(
  attachment
) {

  const normalized =
    normalizeAttachment(
      attachment
    );


  if (!normalized) {

    return null;

  }


  if (
    normalized.type ===
    "image"
  ) {

    return normalized;

  }


  const blob =
    await getMediaBlob(
      normalized.mediaId
    );


  if (!blob) {

    return {
      ...normalized,
      mediaUnavailable:
        true
    };

  }


  // The recording itself goes to Supabase Storage (media-upload.js); the
  // server gets a short-lived link. If the upload fails, a small file can
  // still travel inside the request.
  let mediaUrl =
    "";

  let mediaDataUrl =
    "";

  try {

    mediaUrl =
      (await window.ChatiUploads.upload(
        blob
      )).url;

  }

  catch (error) {

    console.warn(
      "Media upload failed; sending it inline if it is small:",
      error
    );

    if (
      blob.size <=
      MAX_INLINE_MEDIA_BYTES
    ) {

      mediaDataUrl =
        await blobToDataUrl(
          blob
        );

    }

  }


  const media =
    mediaUrl
      ? { mediaUrl }
      : mediaDataUrl
        ? { mediaDataUrl }
        : { mediaUnavailable: true };


  if (
    normalized.type ===
    "audio"
  ) {

    return {
      ...normalized,
      ...media
    };

  }


  let frames =
    [];


  try {

    frames =
      await extractVideoFrames(
        blob,
        normalized.duration,
        VIDEO_FRAME_COUNT
      );

  }

  catch (error) {

    console.warn(
      "Video frame extraction failed; sending audio/context only:",
      error
    );

  }


  return {
    ...normalized,
    ...media,
    frames
  };

}


mobileSidebarBtn?.addEventListener(

  "click",

  () => {

    const open =
      sidebar
        ?.classList
        .contains(
          "mobile-open"
        );


    setMobileSidebarOpen(
      !open
    );

  }

);


sidebarMobileOverlay?.addEventListener(
  "click",
  closeMobileSidebar
);


sidebar?.addEventListener(

  "click",

  event => {

    if (
      !isMobileLayout()
    ) {

      return;

    }


    const navigated =
      event.target.closest(
        ".nav-btn, .settings-btn, .history-item, .sidebar-brand"
      );


    if (navigated) {

      closeMobileSidebar();

    }

  }

);


document.addEventListener(

  "keydown",

  event => {

    if (
      event.key ===
        "Escape" &&
      sidebar
        ?.classList
        .contains(
          "mobile-open"
        )
    ) {

      closeMobileSidebar();

    }

  }

);


window.addEventListener(
  "resize",
  syncMobileShellState,
  {
    passive:
      true
  }
);


window.visualViewport
  ?.addEventListener(
    "resize",
    updateMobileViewportHeight,
    {
      passive:
        true
    }
  );


window.visualViewport
  ?.addEventListener(
    "scroll",
    updateMobileViewportHeight,
    {
      passive:
        true
    }
  );


chooseCharacterImageBtn?.addEventListener(
  "click",
  () =>
    characterImageFile
      ?.click()
);


removeCharacterImageBtn?.addEventListener(

  "click",

  () => {

    characterImage.value =
      "";

    updateAvatarPreview();

  }

);


characterImageFile?.addEventListener(

  "change",

  async () => {

    await applyLocalImageSelection(
      characterImageFile,
      characterImage,
      updateAvatarPreview,
      {
        maxWidth:
          720,
        maxHeight:
          720,
        quality:
          0.86,
        targetBytes:
          420 *
          1024
      }
    );

  }

);


chooseCharacterBackgroundBtn?.addEventListener(
  "click",
  () =>
    characterBackgroundFile
      ?.click()
);


removeCharacterBackgroundBtn?.addEventListener(

  "click",

  () => {

    characterBackground.value =
      "";

    updateBackgroundPreview();

  }

);


characterBackgroundFile?.addEventListener(

  "change",

  async () => {

    await applyLocalImageSelection(
      characterBackgroundFile,
      characterBackground,
      updateBackgroundPreview,
      {
        maxWidth:
          1800,
        maxHeight:
          1200,
        quality:
          0.82,
        targetBytes:
          900 *
          1024
      }
    );

  }

);


chooseGroupBackgroundBtn?.addEventListener(
  "click",
  () =>
    groupBackgroundFile
      ?.click()
);


removeGroupBackgroundBtn?.addEventListener(

  "click",

  () => {

    if (
      groupBackground
    ) {

      groupBackground.value =
        "";

    }


    updateGroupBackgroundPreview();

  }

);


groupBackgroundFile?.addEventListener(

  "change",

  async () => {

    await applyLocalImageSelection(
      groupBackgroundFile,
      groupBackground,
      updateGroupBackgroundPreview,
      {
        maxWidth:
          1800,
        maxHeight:
          1200,
        quality:
          0.82,
        targetBytes:
          900 *
          1024
      }
    );

  }

);


pronounPicker.addEventListener(

  "click",

  event => {

    const button =
      event.target.closest(
        ".pronoun-option"
      );


    if (button) {

      setPronouns(
        button.dataset.pronouns
      );

    }

  }

);


characterImage.addEventListener(
  "input",
  updateAvatarPreview
);


characterBackground.addEventListener(
  "input",
  updateBackgroundPreview
);


characterHasPowers.addEventListener(
  "change",
  togglePowersFields
);


addExampleBtn.addEventListener(

  "click",

  () =>
    createExampleEditor()

);


sidebarCollapseBtn?.addEventListener(

  "click",

  () => {

    const collapsed =
      sidebar
        ?.classList
        .contains(
          "is-collapsed"
        );


    setSidebarCollapsed(
      !collapsed
    );

  }

);


sidebarBrandBtn?.addEventListener(

  "click",

  () => {

    if (
      !confirmAndDiscardPrivateChat()
    ) {

      return;

    }


    showHomeView();

  }

);


sidebarSearch?.addEventListener(

  "click",

  event => {

    if (
      sidebar
        ?.classList
        .contains(
          "is-collapsed"
        ) &&
      event.target !==
        sidebarSearchClear
    ) {

      setSidebarCollapsed(
        false
      );


      setTimeout(
        () =>
          sidebarSearchInput
            ?.focus(),
        180
      );

    }

  }

);


sidebarSearchInput?.addEventListener(

  "input",

  () => {

    sidebarSearchQuery =
      sidebarSearchInput.value
        .trim();


    updateSidebarSearchClear();
    renderCharacters();
    renderGroups();
    renderChatHistory();

  }

);


sidebarSearchClear?.addEventListener(

  "click",

  event => {

    event.preventDefault();
    event.stopPropagation();

    clearSidebarSearch();

    sidebarSearchInput
      ?.focus();

  }

);


createBtn.addEventListener(

  "click",

  () => {

    if (
      !confirmAndDiscardPrivateChat()
    ) {

      return;

    }


    openCreateChoice();

  }

);


mainCreateBtn.addEventListener(

  "click",

  () =>
    openCreateChoice()

);


homeCreateGroupBtn?.addEventListener(

  "click",

  () =>
    showGroupCreateView()

);


createChoiceOverlay?.addEventListener(
  "click",
  closeCreateChoice
);


closeCreateChoiceBtn?.addEventListener(
  "click",
  closeCreateChoice
);


chooseCharacterBtn?.addEventListener(

  "click",

  () => {
    closeCreateChoice();
    showCreateView();
  }

);


chooseGroupBtn?.addEventListener(

  "click",

  () => {
    closeCreateChoice();
    showGroupCreateView();
  }

);


chatsBtn.addEventListener(

  "click",

  () => {

    if (
      !confirmAndDiscardPrivateChat()
    ) {

      return;

    }


    showHomeView();

  }

);


chatBackBtn.addEventListener(

  "click",

  () => {

    if (
      !confirmAndDiscardPrivateChat()
    ) {

      return;

    }


    showHomeView();

  }

);


backBtn.addEventListener(

  "click",

  () => {

    if (
      editingCharacterId &&
      currentCharacter
    ) {

      openChat(
        currentCharacter,
        currentChatId
      );

    }

    else {

      showHomeView();

    }

  }

);


cancelCharacterBtn.addEventListener(

  "click",

  () => {

    if (
      editingCharacterId &&
      currentCharacter
    ) {

      openChat(
        currentCharacter,
        currentChatId
      );

    }

    else {

      showHomeView();

    }

  }

);



groupBackBtn?.addEventListener(

  "click",

  () => {

    if (
      editingGroupId &&
      currentCharacter?.isGroup
    ) {

      openChat(
        currentCharacter,
        currentChatId
      );

    }

    else {

      showHomeView();

    }

  }

);


cancelGroupBtn?.addEventListener(
  "click",
  () => groupBackBtn?.click()
);


groupBackground?.addEventListener(
  "input",
  updateGroupBackgroundPreview
);


groupForm?.addEventListener(

  "submit",

  event => {

    event.preventDefault();


    const name =
      groupName.value
        .trim();


    const memberIds =
      [...selectedGroupMemberIds];


    if (
      memberIds.length < 2
    ) {

      alert(
        "Choose at least two characters for the group."
      );


      return;

    }


    const existing =
      editingGroupId
        ? characters.find(
            item =>
              item.id ===
                editingGroupId &&
              isGroupCharacter(item)
          )
        : null;


    const members =
      memberIds
        .map(
          getCharacterById
        )
        .filter(Boolean);


    const group =
      normalizeCharacter({
        ...(existing || {}),
        id:
          existing?.id ||
          `group_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        createdAt:
          existing?.createdAt ||
          Date.now(),
        name,
        image: "",
        pronouns: "THEY",
        bio:
          `Group chat with ${members.map(member => member.name).join(", ")}`,
        description:
          `Group chat with ${members.map(member => member.name).join(", ")}`,
        personality: "",
        scenario: "",
        instructions: "",
        exampleMessages: [],
        hasPowers: false,
        powerSystem: "",
        combatStyle: "",
        abilities: "",
        powerLimits: "",
        background:
          groupBackground.value
            .trim(),
        noFilter:
          isNoFilterToggleOn(
            "group"
          ),
        adultContent:
          isNoFilterToggleOn(
            "group"
          ) &&
          isAdultToggleOn(
            "group"
          ),
        isGroup: true,
        memberIds
      });


    const index =
      characters.findIndex(
        item =>
          item.id ===
            group.id
      );


    if (index >= 0) {

      characters[index] =
        group;

    }

    else {

      characters.push(
        group
      );

    }


    saveCharacters();


    editingGroupId =
      null;


    selectedGroupMemberIds =
      new Set();


    if (existing) {

      openChat(
        group,
        currentChatId
      );

    }

    else {

      const chat =
        createNewChat(
          group,
          false
        );


      openChat(
        group,
        chat?.id || null
      );

    }

  }

);


settingsBtn.addEventListener(

  "click",

  openSettings

);


settingsOverlay?.addEventListener(

  "click",

  closeSettings

);


closeSettingsBtn?.addEventListener(

  "click",

  closeSettings

);


settingsDoneBtn?.addEventListener(

  "click",

  closeSettings

);


installAppBtn?.addEventListener(

  "click",

  requestChatiInstall

);


installNudgeBtn?.addEventListener(

  "click",

  requestChatiInstall

);


installNudgeCloseBtn?.addEventListener(

  "click",

  dismissInstallNudge

);


roleplayLevelButtons
  .forEach(
    button => {

      button.addEventListener(

        "click",

        () => {

          saveRoleplayLevel(
            button.dataset
              .roleplayLevel
          );

        }

      );

    }
  );



exportBackupBtn?.addEventListener(

  "click",

  exportChatiBackup

);


restoreBackupBtn?.addEventListener(

  "click",

  () => {

    if (
      isSending
    ) {

      return;

    }


    backupFileInput
      ?.click();

  }

);


backupFileInput?.addEventListener(

  "change",

  event => {

    const file =
      event.target
        ?.files?.[0];


    if (file) {

      restoreChatiBackupFile(
        file
      );

    }

  }

);


settingsEditCurrentBtn?.addEventListener(

  "click",

  () => {

    if (
      !currentCharacter
    ) {

      return;

    }


    closeSettings();


    if (
      isGroupCharacter(
        currentCharacter
      )
    ) {

      showGroupCreateView(
        currentCharacter
      );

    }

    else {

      showCreateView(
        currentCharacter
      );

    }

  }

);


editCharacterMenuBtn.addEventListener(

  "click",

  () => {

    closeChatMenu();


    if (
      !currentCharacter
    ) {

      return;

    }


    if (
      isGroupCharacter(
        currentCharacter
      )
    ) {

      showGroupCreateView(
        currentCharacter
      );

    }

    else {

      showCreateView(
        currentCharacter
      );

    }

  }

);


characterForm.addEventListener(

  "submit",

  event => {

    event.preventDefault();


    const existing =
      editingCharacterId

        ? characters.find(

            character =>
              character.id ===
              editingCharacterId

          )

        : null;


    const character =
      normalizeCharacter({

        ...(existing || {}),

        id:
          existing?.id ||
          Date.now(),

        createdAt:
          existing?.createdAt ||
          Date.now(),

        name:
          characterName
            .value
            .trim(),

        image:
          characterImage
            .value
            .trim(),

        pronouns:
          characterPronouns.value,

        bio:
          characterBio
            .value
            .trim(),

        description:
          characterBio
            .value
            .trim(),

        personality:
          characterPersonality
            .value
            .trim(),

        flaws:
          (characterFlaws?.value || "")
            .trim(),

        scenario:
          characterScenario
            .value
            .trim(),

        instructions:
          characterInstructions
            .value
            .trim(),

        noFilter:
          $("characterNoFilterToggle")
            ?.getAttribute(
              "aria-checked"
            ) === "true",

        adultContent:
          isNoFilterToggleOn() &&
          isAdultToggleOn(),

                replyLength:
          characterReplyLength?.value ||
          "auto",
        voiceId:
          $("characterVoiceId")?.value ||
          "",
        voiceName:
          $("characterVoiceId")?.value
            ? $("characterVoiceName")?.value ||
              ""
            : "",

        appearance: {

          physical:
            characterPhysicalAppearance
              .value
              .trim(),

          defaultOutfit:
            characterDefaultOutfit
              .value
              .trim(),

          startingOutfit:
            characterStartingOutfit
              .value
              .trim(),

          accessories:
            characterAccessories
              .value
              .trim(),

          maintainContinuity:
            characterMaintainVisualContinuity
              .checked

        },

        exampleMessages:
          collectExamples(),

        hasPowers:
          characterHasPowers.checked,

        powerSystem:
          characterPowerSystem
            .value
            .trim(),

        combatStyle:
          characterCombatStyle
            .value
            .trim(),

        abilities:
          characterAbilities
            .value
            .trim(),

        powerLimits:
          characterPowerLimits
            .value
            .trim(),

        background:
          characterBackground
            .value
            .trim()

      });


    if (
      !character.name ||
      !character.personality
    ) {

      return;

    }


    if (
      existing
    ) {

      const index =
        characters.findIndex(

          item =>
            item.id ===
            existing.id

        );


      characters[index] =
        character;


      if (
        currentCharacter?.id ===
        character.id
      ) {

        currentCharacter =
          character;

      }

    }

    else {

      characters.push(
        character
      );

    }


    saveCharacters();

    resetCharacterForm();


    if (
      existing
    ) {

      openChat(
        character,
        currentChatId
      );

    }

    else {

      showHomeView();

    }

  }

);


function renderCharacters() {

  charactersGrid.innerHTML =
    "";


  const query =
    sidebarSearchQuery
      .trim()
      .toLowerCase();


  const standaloneCharacters =
    getStandaloneCharacters();


  const visibleCharacters =
    standaloneCharacters.filter(

      character => {

        if (!query) {

          return true;

        }


        return [
          character.name,
          character.bio,
          character.personality
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(query);

      }

    );


  const visibleGroupMatches =
    getGroups().filter(

      group => {

        if (!query) {

          return true;

        }


        return [
          group.name,
          ...getGroupMembers(
            group
          ).map(
            member =>
              member.name
          )
        ]
          .join(" ")
          .toLowerCase()
          .includes(query);

      }

    );


  const shouldShowEmpty =
    !visibleCharacters.length &&
    !visibleGroupMatches.length;


  emptyState.style.display =
    shouldShowEmpty
      ? "flex"
      : "none";


  if (shouldShowEmpty) {

    const searching =
      Boolean(query) &&
      standaloneCharacters.length > 0;


    if (emptyStateTitle) {

      emptyStateTitle.textContent =
        searching
          ? "No matches"
          : "No characters yet";

    }


    if (emptyStateText) {

      emptyStateText.textContent =
        searching
          ? "Try a different character or chat name."
          : "Create your first AI character and start chatting.";

    }

  }


  visibleCharacters.forEach(

    character => {

      const card =
        document.createElement(
          "div"
        );


      card.className =
        "character-card";


      if (
        character.image
      ) {

        const image =
          document.createElement(
            "img"
          );


        image.src =
          character.image;


        image.alt =
          character.name;


        image.className =
          "character-image";


        card.appendChild(
          image
        );

      }

      else {

        const placeholder =
          document.createElement(
            "div"
          );


        placeholder.className =
          "character-placeholder";


        placeholder.textContent =
          (
            character.name ||
            "C"
          )
            .trim()
            .slice(0, 1)
            .toUpperCase();


        card.appendChild(
          placeholder
        );

      }


      const info =
        document.createElement(
          "div"
        );


      info.className =
        "character-info";


      const title =
        document.createElement(
          "h3"
        );


      title.textContent =
        character.name;


      const description =
        document.createElement(
          "p"
        );


      description.textContent =
        character.bio ||
        "AI Character";


      info.append(
        title,
        description
      );


      card.appendChild(
        info
      );


      card.addEventListener(

        "click",

        () =>
          openChat(
            character
          )

      );


      charactersGrid.appendChild(
        card
      );

    }

  );

}



function renderGroups() {

  if (
    !groupsGrid ||
    !groupsSection
  ) {

    return;

  }


  groupsGrid.innerHTML =
    "";


  const query =
    sidebarSearchQuery
      .trim()
      .toLowerCase();


  const groups =
    getGroups()
      .filter(

        group => {

          if (!query) {

            return true;

          }


          const members =
            getGroupMembers(
              group
            );


          return [
            group.name,
            ...members.map(
              member =>
                member.name
            )
          ]
            .join(" ")
            .toLowerCase()
            .includes(query);

        }

      );


  groupsSection
    .classList
    .toggle(
      "hidden",
      groups.length === 0
    );


  groups.forEach(

    group => {

      const members =
        getGroupMembers(
          group
        );


      const card =
        document.createElement(
          "button"
        );


      card.type =
        "button";


      card.className =
        "group-card";


      const top =
        document.createElement(
          "div"
        );


      top.className =
        "group-card-top";


      const stack =
        document.createElement(
          "span"
        );


      stack.className =
        "group-avatar-stack";


      fillAvatarStack(
        stack,
        members,
        4
      );


      const count =
        document.createElement(
          "span"
        );


      count.className =
        "group-card-count";


      count.textContent =
        `${members.length} characters`;


      top.append(
        stack,
        count
      );


      const title =
        document.createElement(
          "h4"
        );


      title.textContent =
        group.name;


      const description =
        document.createElement(
          "p"
        );


      description.textContent =
        members.length
          ? members
              .map(member => member.name)
              .join(" · ")
          : "No active characters";


      card.append(
        top,
        title,
        description
      );


      card.addEventListener(

        "click",

        () => {

          if (
            !confirmAndDiscardPrivateChat()
          ) {

            return;

          }


          openChat(
            group
          );

        }

      );


      groupsGrid.appendChild(
        card
      );

    }

  );

}


function makeChatTitle(
  text
) {

  const clean =
    text
      .replace(
        /\s+/g,
        " "
      )
      .trim();


  return (
    clean.length <= 28

      ? clean

      : `${clean.slice(
          0,
          28
        )}...`
  );

}


function renderChatHistory() {

  chatHistoryList.innerHTML =
    "";


  const allChats =
    [];


  characters.forEach(

    character => {

      getCharacterChats(
        character.id
      )
        .forEach(

          chat => {

            allChats.push({

              character,

              chat

            });

          }

        );

    }

  );


  allChats.sort(

    (a, b) =>
      b.chat.updatedAt -
      a.chat.updatedAt

  );


  const query =
    sidebarSearchQuery
      .trim()
      .toLowerCase();


  const visibleChats =
    query
      ? allChats.filter(

          ({
            character,
            chat
          }) =>
            `${character.name} ${chat.title}`
              .toLowerCase()
              .includes(query)

        )
      : allChats;


  if (chatHistoryCount) {

    chatHistoryCount.textContent =
      String(
        visibleChats.length
      );

  }


  if (
    !visibleChats.length
  ) {

    const empty =
      document.createElement(
        "p"
      );


    empty.className =
      "history-empty";


    empty.textContent =
      query
        ? "No matching chats"
        : "No chats yet";


    chatHistoryList.appendChild(
      empty
    );


    return;

  }


  visibleChats.forEach(

    ({
      character,
      chat
    }) => {

      const button =
        document.createElement(
          "button"
        );


      button.className =
        "history-item";


      button.title =
        `${character.name} — ${chat.title}`;


      const active =
        currentCharacter?.id ===
          character.id &&
        currentChatId ===
          chat.id;


      if (active) {

        button
          .classList
          .add(
            "active"
          );

      }


      const avatar =
        document.createElement(
          "span"
        );


      avatar.className =
        "history-avatar";


      if (
        isGroupCharacter(
          character
        )
      ) {

        avatar.classList.add(
          "history-group-stack"
        );


        fillAvatarStack(
          avatar,
          getGroupMembers(
            character
          ),
          2
        );

      }

      else if (character.image) {

        const image =
          document.createElement(
            "img"
          );


        image.src =
          character.image;


        image.alt =
          "";


        avatar.appendChild(
          image
        );

      }

      else {

        avatar.textContent =
          getInitials(
            character.name
          );

      }


      const copy =
        document.createElement(
          "span"
        );


      copy.className =
        "history-copy";


      const name =
        document.createElement(
          "span"
        );


      name.className =
        "history-character";


      name.textContent =
        character.name;


      const title =
        document.createElement(
          "span"
        );


      title.className =
        "history-title";


      title.textContent =
        chat.title;


      copy.append(
        name,
        title
      );


      const activeDot =
        document.createElement(
          "span"
        );


      activeDot.className =
        "history-active-dot";


      activeDot.setAttribute(
        "aria-hidden",
        "true"
      );


      button.append(
        avatar,
        copy,
        activeDot
      );


      button.addEventListener(

        "click",

        () => {

          if (
            !isSending
          ) {

            if (
              !confirmAndDiscardPrivateChat()
            ) {

              return;

            }


            openChat(
              character,
              chat.id
            );

          }

        }

      );


      chatHistoryList.appendChild(
        button
      );

    }

  );

}


function applyCharacterBackground(
  character
) {

  const url =
    character
      ?.background
      ?.trim();


  if (!url) {

    chatBackground
      .style
      .backgroundImage =
      "none";


    chatBackground
      .classList
      .remove(
        "active"
      );


    return;

  }


  chatBackground
    .style
    .backgroundImage =
    `url("${url.replace(
      /"/g,
      '\\"'
    )}")`;


  chatBackground
    .classList
    .add(
      "active"
    );

}


function openChat(
  character,
  requestedChatId = null
) {

  if (isSending) {

    return;

  }


  closeMemoryViewer();

  closeAllFloatingUi();

  setSidebarViewState(
    "chats"
  );

  clearPendingAttachment();


  currentCharacter =
    normalizeCharacter(
      character
    );


  const characterIndex =
    characters.findIndex(

      item =>
        item.id ===
        currentCharacter.id

    );


  if (
    characterIndex >= 0
  ) {

    characters[
      characterIndex
    ] =
      currentCharacter;


    saveCharacters();

  }


  const requestedPrivateChat =
    requestedChatId

      ? getTemporaryPrivateChat(
          currentCharacter.id,
          requestedChatId
        )

      : null;


  let chats =
    getCharacterChats(
      currentCharacter.id
    );


  if (
    !requestedPrivateChat &&
    !chats.length
  ) {

    const firstChat =
      buildNewChat({
        ownerCharacter:
          currentCharacter
      });


    chats.push(
      firstChat
    );


    saveCharacterChats(
      currentCharacter.id,
      chats
    );

  }


  let selected =
    requestedPrivateChat;


  if (
    !selected &&
    requestedChatId
  ) {

    selected =
      chats.find(

        chat =>
          chat.id ===
          requestedChatId

      );

  }


  if (!selected) {

    const active =
      localStorage.getItem(

        getActiveChatKey(
          currentCharacter.id
        )

      );


    selected =
      chats.find(

        chat =>
          chat.id ===
          active

      );

  }


  if (
    !selected &&
    chats.length
  ) {

    selected =
      [...chats]
        .sort(

          (a, b) =>
            b.updatedAt -
            a.updatedAt

        )[0];

  }


  if (!selected) {

    return;

  }


  currentChatId =
    selected.id;


  if (
    !selected.isPrivate
  ) {

    localStorage.setItem(

      getActiveChatKey(
        currentCharacter.id
      ),

      currentChatId

    );

  }


  homeView
    .classList
    .add(
      "hidden"
    );


  createView
    .classList
    .add(
      "hidden"
    );


  groupCreateView
    ?.classList
    .add(
      "hidden"
    );


  chatView
    .classList
    .remove(
      "hidden"
    );


  chatCharacterName.textContent =
    currentCharacter.name;


  const activeGroupMembers =
    isGroupCharacter(
      currentCharacter
    )
      ? getGroupMembers(
          currentCharacter
        )
      : [];


  chatCharacterDescription.textContent =
    isGroupCharacter(
      currentCharacter
    )
      ? `${activeGroupMembers.length} characters · Shared conversation`
      : (
          currentCharacter.bio ||
          "AI Character"
        );


  if (
    isGroupCharacter(
      currentCharacter
    )
  ) {

    chatCharacterImage
      .removeAttribute(
        "src"
      );


    chatCharacterImage.style.display =
      "none";


    chatGroupAvatar
      ?.classList
      .remove(
        "hidden"
      );


    fillAvatarStack(
      chatGroupAvatar,
      activeGroupMembers,
      3
    );

  }

  else if (
    currentCharacter.image
  ) {

    chatGroupAvatar
      ?.classList
      .add(
        "hidden"
      );


    chatCharacterImage.src =
      currentCharacter.image;


    chatCharacterImage.style.display =
      "block";

  }

  else {

    chatGroupAvatar
      ?.classList
      .add(
        "hidden"
      );


    chatCharacterImage
      .removeAttribute(
        "src"
      );


    chatCharacterImage.style.display =
      "none";

  }


  applyCharacterBackground(
    currentCharacter
  );


  updatePrivateChatUi(
    selected
  );


  updateGroupChatUi();


  renderMessages();

  renderChatHistory();


  syncMobileShellState();


  setTimeout(

    () => {

      if (
        !isMobileLayout()
      ) {

        messageInput.focus({
          preventScroll: true
        });

      }

    },

    80

  );

}


// Some models narrate without asterisks but quote the dialogue:
//   She smiles. "Hello."
// In that case everything outside the quotes is action/narration, so show it
// with the action style. Replies that already use asterisks are untouched.
// Removes the quotation marks that wrap speech in one stretch of text
// between *actions*, leaving quotes inside a sentence ("a 'word' like
// this") alone.
function stripSpeechQuotes(segment) {

  return segment
    .split(/(\n+)/)
    .map(line => {
      const quotes = (line.match(/["“”«»]/g) || []).length;
      if (!quotes) return line;
      const body = line.trim();
      const opens = /^["“«]/.test(body);
      const closes = /["”»]$/.test(body);
      if (quotes % 2 === 0) {
        return opens && closes
          ? line.replace(/^(\s*)["“«]/, "$1").replace(/["”»](\s*)$/, "$1")
          : line;
      }
      // An odd count: the speech continues across an action.
      if (opens) return line.replace(/^(\s*)["“«]/, "$1");
      if (closes) return line.replace(/["”»](\s*)$/, "$1");
      return line;
    })
    .join("");

}


function normalizeRoleplayText(
  text
) {

  const value =
    String(
      text || ""
    );


  if (
    value.includes("*")
  ) {

    // Speech needs no quotation marks next to *actions* (it is already
    // set apart): drop quotes that open or close a spoken stretch.
    return value
      .split(/(\*\*[\s\S]*?\*\*|\*(?!\*)[\s\S]*?\*)/)
      .map(
        (segment, index) =>
          index % 2 === 1
            ? segment
            : stripSpeechQuotes(segment)
      )
      .join("");

  }


  const quotePattern =
    /("[^"\n]*"|“[^”\n]*”|«[^»\n]*»)/g;


  if (
    !quotePattern.test(
      value
    )
  ) {

    return value;

  }


  return value
    .split(
      quotePattern
    )
    .map(
      (
        segment,
        index
      ) => {

        // Odd indexes are the quoted dialogue captured by the split.
        if (
          index % 2 === 1 ||
          !/\p{L}/u.test(
            segment
          )
        ) {

          return segment;

        }


        return segment.replace(
          /^(\s*)([\s\S]*?)(\s*)$/,
          (
            match,
            lead,
            body,
            trail
          ) =>
            `${lead}*${body}*${trail}`
        );

      }
    )
    .join("");

}


function renderRichText(
  element,
  text
) {

  element.replaceChildren();


  text =
    normalizeRoleplayText(
      text
    );


  const pattern =
    /(\*\*[\s\S]*?\*\*|\*(?!\*)[\s\S]*?\*)/g;


  let lastIndex =
    0;


  let match;


  while (
    (
      match =
        pattern.exec(
          text
        )
    )
  ) {

    if (
      match.index >
      lastIndex
    ) {

      element.appendChild(

        document.createTextNode(

          text.slice(
            lastIndex,
            match.index
          )

        )

      );

    }


    const token =
      match[0];


    const strip =
      token.startsWith(
        "**"
      )
        ? 2
        : 1;


    const action =
      document.createElement(
        "span"
      );


    action.className =
      "action-text";


    action.textContent =
      token.slice(

        strip,

        token.length -
        strip

      );


    element.appendChild(
      action
    );


    lastIndex =
      pattern.lastIndex;

  }


  if (
    lastIndex <
    text.length
  ) {

    element.appendChild(

      document.createTextNode(

        text.slice(
          lastIndex
        )

      )

    );

  }

}


function renderMessageContent(
  bubble,
  message
) {

  bubble.replaceChildren();


  const attachmentData =
    normalizeAttachment(
      message.attachment
    );


  if (
    attachmentData
  ) {

    const attachment =
      document.createElement(
        "div"
      );


    attachment.className =
      `message-attachment ${attachmentData.type}`;


    if (
      attachmentData.type ===
      "image"
    ) {

      const image =
        document.createElement(
          "img"
        );


      image.src =
        attachmentData.dataUrl;

      image.alt =
        "Scene reference";


      attachment.appendChild(
        image
      );

    }


    if (
      attachmentData.type ===
      "audio"
    ) {

      // A sound in the scene: just a play button, like the character's
      // voice button, with no file name or player box.
      attachment.appendChild(
        createSoundChip(
          attachmentData
        )
      );

    }


    if (
      attachmentData.type ===
      "video"
    ) {

      const video =
        document.createElement(
          "video"
        );


      video.controls =
        true;

      video.preload =
        "metadata";

      video.playsInline =
        true;


      if (
        attachmentData.thumbnailDataUrl
      ) {

        video.poster =
          attachmentData.thumbnailDataUrl;

      }


      attachment.appendChild(
        video
      );


      getMediaBlob(
        attachmentData.mediaId
      )
        .then(

          blob => {

            if (blob) {

              video.src =
                URL.createObjectURL(
                  blob
                );

            }

          }

        )
        .catch(
          () => {}
        );

    }


    if (
      attachmentData.note
        ?.trim()
    ) {

      const note =
        document.createElement(
          "div"
        );


      note.className =
        "message-attachment-note";


      note.textContent =
        attachmentData.note
          .trim();


      attachment.appendChild(
        note
      );

    }


    bubble.appendChild(
      attachment
    );

  }


  const text =
    message.sender ===
    "character"

      ? getMessageText(
          message
        )

      : (
          message.text ||
          ""
        );


  if (!text) {

    return;

  }


  const textBlock =
    document.createElement(
      "div"
    );


  textBlock.className =
    "message-text";


  if (
    message.sender ===
      "character" ||
    message.sender ===
      "user"
  ) {

    renderRichText(
      textBlock,
      text
    );

  }

  else {

    textBlock.textContent =
      text;

  }


  bubble.appendChild(
    textBlock
  );

}


function canGroupMessages(
  first,
  second
) {

  if (
    !first ||
    !second
  ) {

    return false;

  }


  const a =
    normalizeMessage(
      first
    );


  const b =
    normalizeMessage(
      second
    );


  if (
    a.sender !==
      b.sender ||
    ![
      "user",
      "character"
    ].includes(
      a.sender
    )
  ) {

    return false;

  }


  if (
    a.sender === "character" &&
    (a.characterId || b.characterId) &&
    String(a.characterId || "") !==
      String(b.characterId || "")
  ) {

    return false;

  }


  const firstTime =
    Number(
      a.time
    ) || 0;


  const secondTime =
    Number(
      b.time
    ) || 0;


  if (
    !firstTime ||
    !secondTime
  ) {

    return true;

  }


  return (
    Math.abs(
      secondTime -
      firstTime
    ) <=
    MESSAGE_GROUP_WINDOW_MS
  );

}


function getMessageGroupPosition(
  chatMessages,
  index
) {

  const message =
    chatMessages[index];


  if (
    !message ||
    ![
      "user",
      "character"
    ].includes(
      normalizeMessage(
        message
      ).sender
    )
  ) {

    return "solo";

  }


  const joinsPrevious =
    canGroupMessages(
      chatMessages[index - 1],
      message
    );


  const joinsNext =
    canGroupMessages(
      message,
      chatMessages[index + 1]
    );


  if (
    joinsPrevious &&
    joinsNext
  ) {

    return "middle";

  }


  if (joinsPrevious) {

    return "end";

  }


  if (joinsNext) {

    return "start";

  }


  return "solo";

}


function createMessageRow(
  message,
  options = {}
) {

  const normalized =
    normalizeMessage(
      message
    );


  const row =
    document.createElement(
      "div"
    );


  row.className =
    `message-row ${normalized.sender}`;


  if (
    normalized.sender ===
      "user" ||
    normalized.sender ===
      "character"
  ) {

    row.classList.add(
      `group-${options.groupPosition || "solo"}`
    );

  }


  row.dataset.messageId =
    normalized.id;


  const bubble =
    document.createElement(
      "div"
    );


  bubble.className =
    `message ${normalized.sender}`;


  bubble.dataset.messageId =
    normalized.id;


  if (
    normalized.id ===
      recentlyAddedMessageId
  ) {

    row.classList.add(
      "message-enter-row"
    );


    bubble.classList.add(
      "message-enter"
    );

  }


  renderMessageContent(
    bubble,
    normalized
  );


  if (
    normalized.sender ===
      "character" &&
    normalized.id ===
      recentlyCompletedMessageId
  ) {

    row.classList.add(
      "response-finished-row"
    );


    bubble.classList.add(
      "response-finished"
    );

  }


  if (
    normalized.sender === "character" &&
    isGroupCharacter(
      currentCharacter
    )
  ) {

    const speaker =
      getMessageSpeaker(
        normalized
      );


    const meta =
      document.createElement(
        "div"
      );


    meta.className =
      "group-speaker-meta";


    const avatar =
      document.createElement(
        "span"
      );


    avatar.className =
      "group-speaker-avatar";


    if (speaker?.image) {

      const image =
        document.createElement(
          "img"
        );


      image.src =
        speaker.image;


      image.alt =
        "";


      avatar.appendChild(
        image
      );

    }

    else {

      avatar.textContent =
        getInitials(
          speaker?.name
        );

    }


    const name =
      document.createElement(
        "span"
      );


    name.textContent =
      speaker?.name ||
      normalized.characterName ||
      "Character";


    meta.append(
      avatar,
      name
    );


    row.appendChild(
      meta
    );

  }


  row.appendChild(
    bubble
  );


  if (
    normalized.sender ===
      "character" ||
    normalized.sender ===
      "user"
  ) {

    bubble.addEventListener(

      "contextmenu",

      event => {

        openMessageContextMenu(

          event,

          normalized.id

        );

      }

    );


    /*
       Mobile does not have a desktop right-click.
       A deliberate long-press opens the exact same message menu,
       while normal taps and vertical scrolling keep working normally.
    */
    let longPressTimer =
      null;

    let longPressStartX =
      0;

    let longPressStartY =
      0;


    const cancelMessageLongPress =
      () => {

        if (
          longPressTimer !==
          null
        ) {

          window.clearTimeout(
            longPressTimer
          );


          longPressTimer =
            null;

        }

      };


    bubble.addEventListener(

      "pointerdown",

      event => {

        if (
          event.pointerType !==
            "touch" ||
          isSending
        ) {

          return;

        }


        cancelMessageLongPress();


        longPressStartX =
          event.clientX;

        longPressStartY =
          event.clientY;


        longPressTimer =
          window.setTimeout(

            () => {

              longPressTimer =
                null;


              openMessageContextMenu(

                {
                  preventDefault() {},
                  clientX:
                    longPressStartX,
                  clientY:
                    longPressStartY
                },

                normalized.id

              );

            },

            480

          );

      },

      {
        passive: true
      }

    );


    bubble.addEventListener(

      "pointermove",

      event => {

        if (
          longPressTimer ===
            null ||
          event.pointerType !==
            "touch"
        ) {

          return;

        }


        const movedX =
          Math.abs(
            event.clientX -
            longPressStartX
          );

        const movedY =
          Math.abs(
            event.clientY -
            longPressStartY
          );


        if (
          movedX > 12 ||
          movedY > 12
        ) {

          cancelMessageLongPress();

        }

      },

      {
        passive: true
      }

    );


    [
      "pointerup",
      "pointercancel",
      "pointerleave"
    ]
      .forEach(
        eventName => {

          bubble.addEventListener(

            eventName,

            cancelMessageLongPress,

            {
              passive: true
            }

          );

        }
      );

  }


  if (
    normalized.sender ===
      "character" &&
    !options.hideTools
  ) {

    const tools =
      document.createElement(
        "div"
      );


    tools.className =
      "message-tools";


    if (
      normalized.variants.length > 1
    ) {

      tools.classList.add(
        "has-variants"
      );

    }


    const left =
      document.createElement(
        "button"
      );


    left.type =
      "button";


    left.className =
      "message-tool-btn";


    left.textContent =
      "←";


    left.title =
      "Previous version";


    const count =
      document.createElement(
        "span"
      );


    count.className =
      "variant-count";


    count.textContent =
      `${normalized.activeVariant + 1}/${normalized.variants.length}`;


    const right =
      document.createElement(
        "button"
      );


    right.type =
      "button";


    right.className =
      "message-tool-btn";


    right.textContent =
      "→";


    right.title =
      "Next version";


    const regenerate =
      document.createElement(
        "button"
      );


    regenerate.type =
      "button";


    regenerate.className =
      "message-tool-btn message-regenerate";


    regenerate.textContent =
      "↻";


    regenerate.title =
      "Generate another version";


    left.disabled =
      isSending ||
      normalized.activeVariant <=
      0;


    right.disabled =
      isSending ||
      normalized.activeVariant >=
      normalized.variants.length -
      1;


    regenerate.disabled =
      isSending;


    left.addEventListener(

      "click",

      () => {

        selectVariant(

          normalized.id,

          normalized.activeVariant -
          1

        );

      }

    );


    right.addEventListener(

      "click",

      () => {

        selectVariant(

          normalized.id,

          normalized.activeVariant +
          1

        );

      }

    );


    regenerate.addEventListener(

      "click",

      () =>
        regenerateMessage(
          normalized.id
        )

    );


    tools.append(

      left,

      count,

      right,

      regenerate

    );


    row.appendChild(
      tools
    );

  }


  return {

    row,

    bubble

  };

}


// Which chat the message list last showed, so a re-render of the same chat
// (regenerate, edit, variant switch, sync) can keep the reader's place.
let lastRenderedChatKey =
  "";


function renderMessages() {

  const chatKey =
    `${currentCharacter?.id || ""}:${currentChatId || ""}`;

  const sameChat =
    chatKey ===
    lastRenderedChatKey;

  lastRenderedChatKey =
    chatKey;

  const keepScrollTop =
    sameChat &&
    messages.childElementCount &&
    !isMessagesNearBottom()
      ? messages.scrollTop
            : null;

  // Rows already on screen for this chat, so unchanged messages keep their
  // DOM node instead of being rebuilt (rebuilding every bubble on each
  // send / finish / sync made them blink and lose their 🔊 button).
  const previousRows =
    new Map();

  if (sameChat) {

    messages
      .querySelectorAll(
        ":scope > .message-row[data-message-id]"
      )
      .forEach(
        row => {
          if (row.__chatiSignature) {
            previousRows.set(
              row.dataset.messageId,
              row
            );
          }
        }
      );

  }


  const chat =
    getCurrentChat();


  if (
    !chat ||
    !chat.messages.length
  ) {

    messages.innerHTML =
      "";

  }


  updatePrivateChatUi(
    chat
  );


  if (!chat) {

    return;

  }


  currentChatTitle.textContent =
    chat.title ||
    "New Chat";


  if (
    !chat.messages.length
  ) {

    const empty =
      document.createElement(
        "div"
      );


    empty.className =
      "chat-empty";


    if (
      isGroupCharacter(
        currentCharacter
      )
    ) {

      const stack =
        document.createElement(
          "div"
        );


      stack.className =
        "group-avatar-stack chat-empty-group-stack";


      fillAvatarStack(
        stack,
        getGroupMembers(
          currentCharacter
        ),
        4
      );


      empty.appendChild(
        stack
      );

    }

    else if (
      currentCharacter.image
    ) {

      const avatar =
        document.createElement(
          "img"
        );


      avatar.className =
        "chat-empty-avatar";


      avatar.src =
        currentCharacter.image;


      avatar.alt =
        currentCharacter.name;


      empty.appendChild(
        avatar
      );

    }


    const title =
      document.createElement(
        "h3"
      );


    title.textContent =
      currentCharacter.name;


    const text =
      document.createElement(
        "p"
      );


    text.textContent =
      isGroupCharacter(
        currentCharacter
      )
        ? "Choose who should respond, then start the shared conversation."
        : `Start a new conversation with ${currentCharacter.name}.`;


    empty.append(
      title,
      text
    );


    messages.appendChild(
      empty
    );


    return;

  }


    const rows =
    chat.messages.map(
      (
        message,
        index
      ) => {

        const row =
          createMessageRow(
            message,
            {
              groupPosition:
                getMessageGroupPosition(
                  chat.messages,
                  index
                )
            }
          ).row;

        const signature =
          messageRowSignature(
            row
          );

        const previous =
          previousRows.get(
            row.dataset.messageId
          );

        if (
          previous &&
          previous.__chatiSignature ===
            signature
        ) {

          // Same content: keep the node on screen, only update the
          // one-time animation classes.
          syncMessageRowClasses(
            previous,
            row
          );

          return previous;

        }

        row.__chatiSignature =
          signature;

        return row;

      }
    );


  // Put the rows in place with as few DOM moves as possible; anything
  // else (typing indicator, streaming row, old rows) is removed.
  let cursor =
    messages.firstChild;

  rows.forEach(
    row => {

      if (cursor === row) {

        cursor =
          row.nextSibling;

        return;

      }

      messages.insertBefore(
        row,
        cursor
      );

    }
  );

  while (cursor) {

    const next =
      cursor.nextSibling;

    cursor.remove();

    cursor =
      next;

  }


  if (
    keepScrollTop !== null
  ) {

    messages.scrollTo({
      top:
        keepScrollTop,
      behavior:
        "instant"
    });

  }
  else {

    scrollToBottom();

  }

}


// One-time animation classes do not count as a change of content.
const TRANSIENT_ROW_CLASSES =
  /\s*\b(message-enter-row|message-enter|response-finished-row|response-finished)\b/g;


function messageRowSignature(
  row
) {

  // Tool buttons are disabled while a reply is being written; that state
  // is kept up to date on the live buttons by setSendingState().
  return row.outerHTML
    .replace(
      TRANSIENT_ROW_CLASSES,
      ""
    )
    .replace(
      / disabled=""/g,
      ""
    );

}


function syncMessageRowClasses(
  target,
  source
) {

  if (target.className !== source.className) {

    target.className =
      source.className;

  }

  // Enabled / disabled tool buttons follow the fresh row (they are only
  // re-enabled by rendering after a reply finishes).
  const freshButtons =
    source.querySelectorAll(
      ".message-tool-btn"
    );

  target
    .querySelectorAll(
      ".message-tool-btn"
    )
    .forEach(
      (
        button,
        index
      ) => {
        const fresh =
          freshButtons[index];
        if (
          fresh &&
          button.disabled !== fresh.disabled
        ) {
          button.disabled =
            fresh.disabled;
        }
      }
    );

  const targetBubble =
    target.querySelector(
      ".message[data-message-id]"
    );

  const sourceBubble =
    source.querySelector(
      ".message[data-message-id]"
    );

  if (
    targetBubble &&
    sourceBubble
  ) {

    // Keep classes that extensions (v11/v12) added to the live bubble.
    const keep =
      [...targetBubble.classList]
        .filter(
          name =>
            /^v1\d-/.test(name)
        );

    const next =
      [
        ...sourceBubble.classList,
        ...keep
      ].join(" ");

    if (targetBubble.className !== next) {

      targetBubble.className =
        next;

    }

  }

}


function scrollToBottom() {

  // Instant: the list has `scroll-behavior: smooth`, and a re-render starts
  // from scrollTop 0, so a smooth scroll would visibly fly up and back down.
  messages.scrollTo({
    top:
      messages.scrollHeight,
    behavior:
      "instant"
  });

}


function isMessagesNearBottom() {

  return (
    messages.scrollHeight -
      messages.scrollTop -
      messages.clientHeight <
    120
  );

}


function showTypingIndicator() {

  removeTypingIndicator();


  const row =
    document.createElement(
      "div"
    );


  row.id =
    "typingIndicator";


  row.className =
    "message-row character typing-row message-enter-row";


  const typingCharacter =
    isGroupCharacter(
      currentCharacter
    )
      ? getSelectedGroupResponder()
      : currentCharacter;


  row.setAttribute(
    "aria-label",
    `${typingCharacter?.name || "Character"} is typing`
  );


  if (
    isGroupCharacter(
      currentCharacter
    )
  ) {

    row.classList.add(
      "group-typing-row"
    );


    const meta =
      document.createElement(
        "div"
      );


    meta.className =
      "group-speaker-meta";


    const avatar =
      document.createElement(
        "span"
      );


    avatar.className =
      "group-speaker-avatar";


    if (typingCharacter?.image) {

      const image =
        document.createElement(
          "img"
        );


      image.src =
        typingCharacter.image;


      image.alt = "";


      avatar.appendChild(
        image
      );

    }

    else {

      avatar.textContent =
        getInitials(
          typingCharacter?.name
        );

    }


    const name =
      document.createElement(
        "span"
      );


    name.textContent =
      typingCharacter?.name ||
      "Character";


    meta.append(
      avatar,
      name
    );


    row.appendChild(
      meta
    );

  }


  const bubble =
    document.createElement(
      "div"
    );


  bubble.className =
    "message character typing-bubble";


  const indicator =
    document.createElement(
      "div"
    );


  indicator.className =
    "typing-indicator";


  for (
    let index = 0;
    index < 3;
    index += 1
  ) {

    indicator.appendChild(

      document.createElement(
        "span"
      )

    );

  }


  bubble.appendChild(
    indicator
  );


  row.appendChild(
    bubble
  );


  messages.appendChild(
    row
  );


  scrollToBottom();

}


function removeTypingIndicator() {

  $("typingIndicator")
    ?.remove();

}


async function readAIStream(
  response,
  streamCharacter = null
) {

  if (
    !response.body
  ) {

    throw new Error(
      "Streaming not supported"
    );

  }


  const reader =
    response.body
      .getReader();


  const decoder =
    new TextDecoder();


  let buffer = "";

  let finalText = "";

  let streamingBubble =
    null;

  let streamingRow =
    null;


  // Paint at most once per frame and only follow the reply while the reader
  // is already at the bottom, so scrolling up to read earlier messages works.
  let streamPaintFrame = 0;


  const paintStream = () => {

    streamPaintFrame = 0;


    if (!streamingBubble) {

      return;

    }


    const followReply =
      isMessagesNearBottom();


    renderRichText(
      streamingBubble,
      finalText
    );


    if (followReply) {

      // Instant, not smooth: a half-finished smooth scroll would read as
      // "user scrolled up" on the next frame and stop following the reply.
      messages.scrollTo({
        top:
          messages.scrollHeight,
        behavior:
          "instant"
      });

    }

  };


  const scheduleStreamPaint = () => {

    if (!streamPaintFrame) {

      streamPaintFrame =
        requestAnimationFrame(
          paintStream
        );

    }

  };


  while (true) {

    const {
      value,
      done
    } =
      await reader.read();


    if (done) {

      break;

    }


    buffer +=
      decoder.decode(

        value,

        {
          stream:
            true
        }

      );


    const lines =
      buffer.split(
        "\n"
      );


    buffer =
      lines.pop() ||
      "";


    for (
      const line of lines
    ) {

      if (
        !line.trim()
      ) {

        continue;

      }


      let packet;


      try {

        packet =
          JSON.parse(
            line
          );

      }

      catch {

        continue;

      }


      if (
        packet.type ===
        "delta"
      ) {

        if (
          !streamingBubble
        ) {

          removeTypingIndicator();


          streamingRow =
            document.createElement(
              "div"
            );


          streamingRow.className =
            "message-row character message-stream-enter-row";


          streamingBubble =
            document.createElement(
              "div"
            );


          streamingBubble.className =
            "message character streaming";


          streamingRow.appendChild(
            streamingBubble
          );


          messages.appendChild(
            streamingRow
          );

        }


        finalText +=
          packet.delta;


        scheduleStreamPaint();

      }


      // The server trimmed a reply that hit the length limit back to its
      // last complete sentence.
      if (
        packet.type ===
          "replace" &&
        typeof packet.text ===
          "string" &&
        streamingBubble
      ) {

        finalText =
          packet.text;

        scheduleStreamPaint();

      }


      if (
        packet.type ===
        "error"
      ) {

        throw new Error(

          packet.message ||
          "Streaming failed"

        );

      }

    }

  }


  if (streamPaintFrame) {

    cancelAnimationFrame(
      streamPaintFrame
    );

    paintStream();

  }


  if (
    buffer.trim()
  ) {

    try {

      const packet =
        JSON.parse(
          buffer
        );


      if (
        packet.type ===
        "delta"
      ) {

        if (
          !streamingBubble
        ) {

          removeTypingIndicator();


          streamingRow =
            document.createElement(
              "div"
            );


          streamingRow.className =
            "message-row character message-stream-enter-row";


          streamingBubble =
            document.createElement(
              "div"
            );


          streamingBubble.className =
            "message character streaming";


          streamingRow.appendChild(
            streamingBubble
          );


          messages.appendChild(
            streamingRow
          );

        }


        finalText +=
          packet.delta;


        renderRichText(

          streamingBubble,

          finalText

        );

      }

    }

    catch {

      // incomplete packet

    }

  }


  streamingBubble
    ?.classList
    .remove(
      "streaming"
    );


  return {

    text:
      finalText.trim(),

    row:
      streamingRow

  };

}


function syncPinsForMessage(
  chat,
  messageId
) {

  const target =
    chat.messages.find(

      message =>
        message.id ===
        messageId

    );


  if (!target) {

    return;

  }


  const memory =
    normalizeMemory(
      chat.memory
    );


  const text =
    getMessageText(
      target
    );


  memory.pinnedMemories =
    memory
      .pinnedMemories
      .map(

        pin =>
          pin.sourceMessageId ===
          messageId

            ? {
                ...pin,
                text
              }

            : pin

      );


  chat.memory =
    memory;

}


function selectVariant(
  messageId,
  newIndex
) {

  if (isSending) {

    return;

  }


  const chat =
    getCurrentChat();


  const message =
    chat
      ?.messages
      .find(

        item =>
          item.id ===
          messageId

      );


  if (
    !message ||
    message.sender !==
    "character"
  ) {

    return;

  }


  const normalized =
    normalizeMessage(
      message
    );


  if (
    newIndex < 0 ||
    newIndex >=
      normalized.variants.length ||
    newIndex ===
      normalized.activeVariant
  ) {

    return;

  }


  updateCurrentChat(

    stored => {

      const target =
        stored.messages.find(

          item =>
            item.id ===
            messageId

        );


      if (!target) {

        return;

      }


      target.activeVariant =
        newIndex;


      target.text =
        target.variants[
          newIndex
        ];


      syncPinsForMessage(
        stored,
        messageId
      );

    }

  );


  renderMessages();


  rebuildMemoryAfterHistoryChange(

    currentCharacter,

    currentChatId

  );

}


function createMemoryPayload(
  memory
) {

  const normalized =
    normalizeMemory(
      memory
    );


  return {

    summary:
      normalized.summary,

    userDetails:
      normalized.userDetails,

    importantFacts:
      normalized.importantFacts,

    currentScene:
      normalized.currentScene,

    currentAppearance:
      normalized.currentAppearance,

    relationshipState:
      normalized.relationshipState,

    unresolvedThreads:
      normalized.unresolvedThreads,

    pinnedMemories:
      normalized.pinnedMemories

  };

}


function getActiveMessages(
  chat
) {

  return chat.messages
    .filter(

      message =>
        message.sender !==
        "system"

    )
    .map(

      message => {

        const normalized =
          normalizeMessage(
            message
          );


        return {

          ...normalized,

          text:
            getMessageText(
              normalized
            )

        };

      }

    );

}


function resetAutomaticMemory(
  characterId,
  chatId,
  {
    fullRebuild = true
  } = {}
) {

  mutateStoredChat(

    characterId,

    chatId,

    chat => {

      const memory =
        normalizeMemory(
          chat.memory
        );


      const ownerCharacter =
        getCharacterById(
          characterId
        ) ||
        (
          String(
            currentCharacter?.id
          ) ===
          String(
            characterId
          )
            ? currentCharacter
            : null
        );


      chat.memory = {

        ...createEmptyMemory(
          ownerCharacter
        ),

        pinnedMemories:
          memory.pinnedMemories,

        needsFullRebuild:
          fullRebuild

      };

    }

  );

}


function removePinsForMissingMessages(
  chat
) {

  const validIds =
    new Set(

      chat.messages.map(

        message =>
          message.id

      )

    );


  const memory =
    normalizeMemory(
      chat.memory
    );


  memory.pinnedMemories =
    memory
      .pinnedMemories
      .filter(

        pin =>
          !pin.sourceMessageId ||
          validIds.has(
            pin.sourceMessageId
          )

      );


  chat.memory =
    memory;

}


async function updateMemoryForChat(
  character,
  chatId,
  force = false
) {

  if (
    !character ||
    !chatId
  ) {

    return;

  }


  const lockKey =
    `${character.id}_${chatId}`;


  if (
    memoryUpdateLocks.has(
      lockKey
    )
  ) {

    return;

  }


  let chat =
    getStoredChat(
      character.id,
      chatId
    );


  if (!chat) {

    return;

  }


  let memory =
    normalizeMemory(
      chat.memory
    );


  let activeMessages =
    getActiveMessages(
      chat
    );


  const totalMessages =
    activeMessages.length;


  const processed =
    Math.min(

      memory
        .lastProcessedMessageCount,

      totalMessages

    );


  const unprocessed =
    totalMessages -
    processed;


  const fullRebuild =
    memory.needsFullRebuild;


  if (
    !force &&
    !fullRebuild &&
    unprocessed <
      MEMORY_BATCH_THRESHOLD
  ) {

    return;

  }


  if (
    unprocessed <= 0
  ) {

    if (
      fullRebuild
    ) {

      mutateStoredChat(

        character.id,

        chatId,

        stored => {

          stored.memory = {

            ...normalizeMemory(
              stored.memory
            ),

            needsFullRebuild:
              false

          };

        }

      );

    }


    return;

  }


  memoryUpdateLocks.add(
    lockKey
  );


  try {

    let start =
      processed;


    // Always start from the first message not yet remembered, so the
    // beginning of a long chat is summarised too (in batches).


    const end =
      Math.min(

        totalMessages,

        start +
        MEMORY_MAX_BATCH_MESSAGES

      );


    const batch =
      activeMessages.slice(
        start,
        end
      );


    const memoryBatch =
      batch.map(

        message => ({

          ...message,

          text:
            isGroupCharacter(
              character
            ) &&
            message.sender ===
              "character"
              ? `${message.characterName || getCharacterById(message.characterId)?.name || "Character"}: ${message.text || ""}`
              : message.text,

          attachment:
            message.attachment

              ? {
                  type:
                    message.attachment.type ||
                    "image",

                  note:
                    message.attachment.note ||
                    "",

                  name:
                    message.attachment.name ||
                    "",

                  duration:
                    message.attachment.duration ||
                    null
                }

              : null

        })

      );


    console.log(

      `🧠 Updating memory: ${character.name} (${batch.length} messages)`

    );


    const memoryCharacter =
      isGroupCharacter(
        character
      )
        ? {
            ...character,
            appearanceRoster:
              getGroupMembers(
                character
              ).map(
                member => ({
                  id:
                    String(
                      member.id
                    ),
                  name:
                    member.name,
                  appearance:
                    normalizeAppearanceProfile(
                      member.appearance
                    )
                })
              )
          }
        : character;


    const response =
      await fetch(

        "/api/memory",

        {
          method:
            "POST",

          headers: {
            "Content-Type":
              "application/json"
          },

          body:
            JSON.stringify({

              character:
                memoryCharacter,

              memory:
                createMemoryPayload(
                  memory
                ),

              messages:
                memoryBatch

            })
        }

      );


    if (
      !response.ok
    ) {

      throw new Error(
        "Memory request failed"
      );

    }


    const data =
      await response.json();


    if (
      !data.memory
    ) {

      throw new Error(
        "Empty memory response"
      );

    }


    const latestChatBeforeSave =
      getStoredChat(
        character.id,
        chatId
      );


    if (
      !latestChatBeforeSave ||
      getActiveMessages(
        latestChatBeforeSave
      ).length <
        end
    ) {

      console.log(
        "🧠 Ignored stale memory result after chat history changed."
      );


      return;

    }


    mutateStoredChat(

      character.id,

      chatId,

      stored => {

        const latest =
          normalizeMemory(
            stored.memory
          );


        stored.memory = {

          summary:
            data.memory.summary ||
            "",

          userDetails:
            Array.isArray(
              data.memory
                .userDetails
            )
              ? data.memory
                  .userDetails
              : latest
                  .userDetails ||
                [],

          importantFacts:
            Array.isArray(
              data.memory
                .importantFacts
            )
              ? data.memory
                  .importantFacts
              : [],

          currentScene:
            data.memory
              .currentScene ||
            "",

          currentAppearance:
            normalizeCurrentAppearance(
              data.memory
                .currentAppearance
            ),

          relationshipState:
            data.memory
              .relationshipState ||
            "",

          unresolvedThreads:
            Array.isArray(
              data.memory
                .unresolvedThreads
            )
              ? data.memory
                  .unresolvedThreads
              : [],

          pinnedMemories:
            latest
              .pinnedMemories,

          lastProcessedMessageCount:
            Math.max(

              latest
                .lastProcessedMessageCount,

              end

            ),

          updatedAt:
            Date.now(),

          needsFullRebuild:
            latest
              .needsFullRebuild

        };

      }

    );


    console.log(
      `✅ Memory saved for ${character.name}`
    );


    if (
      !memoryModal
        .classList
        .contains(
          "hidden"
        ) &&
      currentCharacter?.id ===
        character.id &&
      currentChatId ===
        chatId
    ) {

      renderMemoryViewer();

    }

  }

  catch (error) {

    console.error(
      "Memory update failed:",
      error
    );

    // Don't fall through to the batch check below: it would schedule
    // another attempt every 450 ms forever while the memory API fails.
    // The next message sent tries again.
    memoryUpdateLocks.delete(
      lockKey
    );

    return;

  }

  finally {

    memoryUpdateLocks.delete(
      lockKey
    );

  }


  chat =
    getStoredChat(
      character.id,
      chatId
    );


  if (!chat) {

    return;

  }


  memory =
    normalizeMemory(
      chat.memory
    );


  activeMessages =
    getActiveMessages(
      chat
    );


  const waiting =
    activeMessages.length -
    memory
      .lastProcessedMessageCount;


  if (
    memory.needsFullRebuild &&
    waiting <= 0
  ) {

    mutateStoredChat(

      character.id,

      chatId,

      stored => {

        stored.memory = {

          ...normalizeMemory(
            stored.memory
          ),

          needsFullRebuild:
            false

        };

      }

    );


    if (
      !memoryModal
        .classList
        .contains(
          "hidden"
        )
    ) {

      renderMemoryViewer();

    }


    return;

  }


  if (
    waiting >=
      MEMORY_BATCH_THRESHOLD ||
    (
      memory.needsFullRebuild &&
      waiting > 0
    )
  ) {

    setTimeout(

      () =>
        updateMemoryForChat(

          character,

          chatId,

          memory
            .needsFullRebuild

        ),

      450

    );

  }

}


function rebuildMemoryAfterHistoryChange(
  character,
  chatId
) {

  if (
    !character ||
    !chatId
  ) {

    return;

  }


  resetAutomaticMemory(

    character.id,

    chatId,

    {
      fullRebuild:
        true
    }

  );


  const chat =
    getStoredChat(
      character.id,
      chatId
    );


  if (
    getActiveMessages(

      chat || {
        messages: []
      }

    ).length
  ) {

    setTimeout(

      () =>
        updateMemoryForChat(

          character,

          chatId,

          true

        ),

      100

    );

  }

}


function createMemoryListItem(
  text,
  empty = false
) {

  const item =
    document.createElement(
      "li"
    );


  item.textContent =
    text;


  if (empty) {

    item
      .classList
      .add(
        "memory-empty-item"
      );

  }


  return item;

}


function fillMemoryList(
  element,
  items,
  emptyText
) {

  element.innerHTML =
    "";


  if (
    !items.length
  ) {

    element.appendChild(

      createMemoryListItem(

        emptyText,

        true

      )

    );


    return;

  }


  items.forEach(

    item => {

      element.appendChild(

        createMemoryListItem(
          item
        )

      );

    }

  );

}


function createAppearanceMemoryField(
  label,
  value,
  wide = false
) {

  const field =
    document.createElement(
      "div"
    );


  field.className =
    "memory-appearance-field" +
    (wide ? " wide" : "");


  const labelElement =
    document.createElement(
      "span"
    );

  labelElement.className =
    "memory-appearance-label";

  labelElement.textContent =
    label;


  const valueElement =
    document.createElement(
      "div"
    );

  valueElement.className =
    "memory-appearance-value";

  valueElement.textContent =
    value?.trim() ||
    "Not currently specified.";


  field.append(
    labelElement,
    valueElement
  );


  return field;

}


function renderMemoryAppearance(
  memory,
  ownerCharacter
) {

  if (!memoryAppearance) {

    return;

  }


  memoryAppearance.replaceChildren();


  const stored =
    normalizeCurrentAppearance(
      memory.currentAppearance
    );


  const fallback =
    createInitialCurrentAppearance(
      ownerCharacter
    );


  const entries =
    stored.characters.length
      ? stored.characters
      : fallback.characters;


  if (!entries.length) {

    const empty =
      document.createElement(
        "p"
      );

    empty.className =
      "memory-appearance-empty";

    empty.textContent =
      "No visual state is stored for this chat yet.";

    memoryAppearance.appendChild(
      empty
    );

    return;

  }


  entries.forEach(

    entry => {

      const card =
        document.createElement(
          "article"
        );

      card.className =
        "memory-appearance-card";


      const name =
        document.createElement(
          "div"
        );

      name.className =
        "memory-appearance-name";


      const dot =
        document.createElement(
          "span"
        );

      dot.className =
        "memory-appearance-dot";


      const nameText =
        document.createElement(
          "span"
        );

      nameText.textContent =
        entry.characterName ||
        "Character";


      name.append(
        dot,
        nameText
      );


      const grid =
        document.createElement(
          "div"
        );

      grid.className =
        "memory-appearance-grid";


      grid.append(

        createAppearanceMemoryField(
          "Current outfit",
          entry.outfit
        ),

        createAppearanceMemoryField(
          "Visible condition",
          entry.condition
        ),

        createAppearanceMemoryField(
          "Accessories / equipment",
          entry.accessories,
          true
        ),

        createAppearanceMemoryField(
          "Temporary changes",
          entry.temporaryChanges
            .join(" • "),
          true
        )

      );


      card.append(
        name,
        grid
      );


      memoryAppearance.appendChild(
        card
      );

    }

  );

}


function renderMemoryViewer() {

  const chat =
    getCurrentChat();


  if (
    !chat ||
    !currentCharacter
  ) {

    return;

  }


  const memory =
    normalizeMemory(
      chat.memory
    );


  const total =
    getActiveMessages(
      chat
    ).length;


  const processed =
    Math.min(

      memory
        .lastProcessedMessageCount,

      total

    );


  memoryCharacterLabel.textContent =
    `${currentCharacter.name} • ${chat.title}`;


  memoryMessageCount.textContent =
    `${processed} / ${total} processed`;


  const hasMemory =
    Boolean(

      memory
        .summary
        .trim() ||

      memory
        .userDetails
        .length ||

      memory
        .importantFacts
        .length ||

      memory
        .currentScene
        .trim() ||

      memory
        .currentAppearance
        .characters
        .length ||

      memory
        .relationshipState
        .trim() ||

      memory
        .unresolvedThreads
        .length ||

      memory
        .pinnedMemories
        .length

    );


  memoryStatusText.textContent =
    memory.needsFullRebuild

      ? "Rebuilding memory..."

      : (
          hasMemory

            ? "Memory active"

            : (
                total >=
                MEMORY_BATCH_THRESHOLD

                  ? "Waiting for memory update"

                  : "Not enough messages yet"
              )
        );


  fillMemoryList(

    memoryPinned,

    memory
      .pinnedMemories
      .map(

        pin =>
          pin.text

      ),

    "No pinned memories yet."

  );


  memorySummary.textContent =
    memory
      .summary
      .trim() ||
    "No summary yet.";


  // What the user told the character comes first, marked with 👤.
  fillMemoryList(

    memoryFacts,

    [
      ...memory
        .userDetails
        .map(
          detail =>
            "👤 " + detail
        ),
      ...memory
        .importantFacts
    ],

    "No important memories stored yet."

  );


  memoryScene.textContent =
    memory
      .currentScene
      .trim() ||
    "No current scene stored.";


  renderMemoryAppearance(
    memory,
    currentCharacter
  );


  memoryRelationship.textContent =
    memory
      .relationshipState
      .trim() ||
    "No relationship development stored.";


  fillMemoryList(

    memoryThreads,

    memory
      .unresolvedThreads,

    "No unresolved threads."

  );


  memoryUpdatedAt.textContent =
    memory.updatedAt

      ? (
          "Last updated: " +
          new Date(
            memory.updatedAt
          )
            .toLocaleString()
        )

      : "Memory has not been updated yet.";

}


function openMemoryViewer() {

  if (
    !currentCharacter ||
    !currentChatId
  ) {

    return;

  }


  closeAllFloatingUi();

  renderMemoryViewer();


  memoryModal
    .classList
    .remove(
      "hidden"
    );

}


function closeMemoryViewer() {

  memoryModal
    .classList
    .add(
      "hidden"
    );

}


memoryBtn.addEventListener(
  "click",
  openMemoryViewer
);


closeMemoryBtn.addEventListener(
  "click",
  closeMemoryViewer
);


memoryOverlay.addEventListener(
  "click",
  closeMemoryViewer
);


function findCurrentMessage(
  id
) {

  return (

    getCurrentChat()
      ?.messages
      .find(

        message =>
          message.id ===
          id

      ) ||

    null

  );

}


function isMessagePinned(
  chat,
  id
) {

  return normalizeMemory(
    chat.memory
  )
    .pinnedMemories
    .some(

      pin =>
        pin.sourceMessageId ===
        id

    );

}


function setContextMenuForSender(
  sender
) {

  const isCharacter =
    sender ===
    "character";


  ctxRewind
    .classList
    .toggle(

      "hidden",

      !isCharacter

    );


  ctxPin
    .classList
    .toggle(

      "hidden",

      !isCharacter

    );

}


function openMessageContextMenu(
  event,
  id
) {

  event.preventDefault();


  if (isSending) {

    return;

  }


  const chat =
    getCurrentChat();


  const message =
    chat
      ?.messages
      .find(

        item =>
          item.id ===
          id

      );


  if (
    !chat ||
    !message
  ) {

    return;

  }


  contextMessageId =
    id;


  setContextMenuForSender(
    message.sender
  );


  if (
    message.sender ===
    "character"
  ) {

    ctxPinLabel.textContent =
      isMessagePinned(
        chat,
        id
      )

        ? "Unpin Memory"

        : "Pin Memory";

  }


  messageContextMenu
    .classList
    .remove(
      "hidden"
    );


  const rectangle =
    messageContextMenu
      .getBoundingClientRect();


  let x =
    event.clientX;


  let y =
    event.clientY;


  if (
    x +
      rectangle.width >
    window.innerWidth -
      8
  ) {

    x =
      window.innerWidth -
      rectangle.width -
      8;

  }


  if (
    y +
      rectangle.height >
    window.innerHeight -
      8
  ) {

    y =
      window.innerHeight -
      rectangle.height -
      8;

  }


  messageContextMenu
    .style
    .left =
    `${Math.max(
      8,
      x
    )}px`;


  messageContextMenu
    .style
    .top =
    `${Math.max(
      8,
      y
    )}px`;

}


function closeMessageContextMenu() {

  messageContextMenu
    .classList
    .add(
      "hidden"
    );


  contextMessageId =
    null;


  ctxRewind
    .classList
    .remove(
      "hidden"
    );


  ctxPin
    .classList
    .remove(
      "hidden"
    );

}


ctxCopy.addEventListener(

  "click",

  async () => {

    const message =
      findCurrentMessage(
        contextMessageId
      );


    if (!message) {

      closeMessageContextMenu();

      return;

    }


    const text =
      getMessageText(
        message
      );


    try {

      await navigator
        .clipboard
        .writeText(
          text
        );

    }

    catch {

      const area =
        document.createElement(
          "textarea"
        );


      area.value =
        text;


      document.body
        .appendChild(
          area
        );


      area.select();


      document.execCommand(
        "copy"
      );


      area.remove();

    }


    closeMessageContextMenu();

  }

);


ctxEdit.addEventListener(

  "click",

  () => {

    const id =
      contextMessageId;


    const message =
      findCurrentMessage(
        id
      );


    if (!message) {

      closeMessageContextMenu();

      return;

    }


    const current =
      getMessageText(
        message
      );


    const edited =
      prompt(

        "Edit this message:",

        current

      );


    if (
      edited === null ||
      !edited.trim() ||
      edited.trim() ===
        current
    ) {

      closeMessageContextMenu();

      return;

    }


    updateCurrentChat(

      chat => {

        const target =
          chat.messages.find(

            item =>
              item.id ===
              id

          );


        if (!target) {

          return;

        }


        if (
          target.sender ===
          "character"
        ) {

          const normalized =
            normalizeMessage(
              target
            );


          target.variants[
            normalized.activeVariant
          ] =
            edited.trim();


          target.text =
            edited.trim();


          syncPinsForMessage(
            chat,
            id
          );

        }

        else {

          target.text =
            edited.trim();

        }

      }

    );


    closeMessageContextMenu();

    renderMessages();


    rebuildMemoryAfterHistoryChange(

      currentCharacter,

      currentChatId

    );

  }

);


ctxRewind.addEventListener(

  "click",

  () => {

    const id =
      contextMessageId;


    const chat =
      getCurrentChat();


    const message =
      findCurrentMessage(
        id
      );


    if (
      !chat ||
      !message ||
      message.sender !==
        "character"
    ) {

      closeMessageContextMenu();

      return;

    }


    const index =
      chat.messages
        .findIndex(

          item =>
            item.id ===
            id

        );


    if (
      index === -1
    ) {

      closeMessageContextMenu();

      return;

    }


    const count =
      chat.messages.length -
      index -
      1;


    if (
      count > 0 &&
      !confirm(

        `Rewind to this message? ${count} later message${count === 1 ? "" : "s"} will be removed.`

      )
    ) {

      closeMessageContextMenu();

      return;

    }


    updateCurrentChat(

      stored => {

        stored.messages =
          stored.messages.slice(
            0,
            index + 1
          );


        removePinsForMissingMessages(
          stored
        );

      }

    );


    closeMessageContextMenu();

    renderMessages();


    rebuildMemoryAfterHistoryChange(

      currentCharacter,

      currentChatId

    );

  }

);


ctxPin.addEventListener(

  "click",

  () => {

    const id =
      contextMessageId;


    const message =
      findCurrentMessage(
        id
      );


    if (
      !message ||
      message.sender !==
        "character"
    ) {

      closeMessageContextMenu();

      return;

    }


    updateCurrentChat(

      chat => {

        const memory =
          normalizeMemory(
            chat.memory
          );


        const index =
          memory
            .pinnedMemories
            .findIndex(

              pin =>
                pin.sourceMessageId ===
                id

            );


        if (
          index >= 0
        ) {

          memory
            .pinnedMemories
            .splice(
              index,
              1
            );

        }

        else {

          memory
            .pinnedMemories
            .push({

              id:
                createPinId(),

              text:
                getMessageText(
                  message
                ),

              sourceMessageId:
                id,

              createdAt:
                Date.now()

            });

        }


        chat.memory =
          memory;

      }

    );


    closeMessageContextMenu();


    if (
      !memoryModal
        .classList
        .contains(
          "hidden"
        )
    ) {

      renderMemoryViewer();

    }

  }

);


ctxDelete.addEventListener(

  "click",

  () => {

    const id =
      contextMessageId;


    const chat =
      getCurrentChat();


    const message =
      findCurrentMessage(
        id
      );


    if (
      !chat ||
      !message
    ) {

      closeMessageContextMenu();

      return;

    }


    const label =
      message.sender ===
      "user"

        ? "your message"

        : "this character message";


    if (
      !confirm(
        `Delete ${label}?`
      )
    ) {

      closeMessageContextMenu();

      return;

    }


    deleteMediaForAttachment(
      message.attachment
    );


    updateCurrentChat(

      stored => {

        stored.messages =
          stored.messages.filter(

            item =>
              item.id !==
              id

          );


        removePinsForMissingMessages(
          stored
        );

      }

    );


    closeMessageContextMenu();

    renderMessages();

    renderChatHistory();


    rebuildMemoryAfterHistoryChange(

      currentCharacter,

      currentChatId

    );

  }

);


newChatBtn.addEventListener(

  "click",

  event => {

    event.preventDefault();

    event.stopPropagation();

    toggleNewChatMenu();

  }

);


newNormalChatBtn?.addEventListener(

  "click",

  event => {

    event.preventDefault();

    event.stopPropagation();


    if (
      !currentCharacter ||
      isSending
    ) {

      return;

    }


    if (
      !confirmAndDiscardPrivateChat()
    ) {

      closeNewChatMenu();

      return;

    }


    closeMemoryViewer();

    closeNewChatMenu();


    createNewChat(

      currentCharacter,

      true

    );

  }

);


newPrivateChatBtn?.addEventListener(

  "click",

  event => {

    event.preventDefault();

    event.stopPropagation();


    if (
      !currentCharacter ||
      isSending
    ) {

      return;

    }


    if (
      !confirmAndDiscardPrivateChat()
    ) {

      closeNewChatMenu();

      return;

    }


    closeMemoryViewer();

    closeNewChatMenu();


    createPrivateChat(
      currentCharacter
    );

  }

);


chatMenuBtn.addEventListener(

  "click",

  event => {

    event.stopPropagation();


    closeMessageContextMenu();


    chatMenu
      .classList
      .toggle(
        "hidden"
      );

  }

);


function closeChatMenu() {

  chatMenu
    .classList
    .add(
      "hidden"
    );

}


document.getElementById(
  "exportChatBtn"
)?.addEventListener(
  "click",
  event => {
    event.preventDefault();
    event.stopPropagation();
    closeChatMenu();
    exportCurrentChat();
  }
);


renameChatBtn.addEventListener(

  "click",

  () => {

    const chat =
      getCurrentChat();


    if (!chat) {

      return;

    }


    const name =
      prompt(

        "Rename this chat:",

        chat.title

      );


    if (
      name?.trim()
    ) {

      updateCurrentChat(

        stored => {

          stored.title =
            name.trim();

        }

      );


      renderMessages();

    }


    closeChatMenu();

  }

);


clearChatBtn.addEventListener(

  "click",

  event => {

    event.preventDefault();

    event.stopPropagation();


    if (
      isSending ||
      !currentCharacter ||
      !currentChatId
    ) {

      return;

    }


    const characterId =
      currentCharacter.id;


    const chatId =
      currentChatId;


    const chat =
      getStoredChat(
        characterId,
        chatId
      );


    if (!chat) {

      return;

    }


    const confirmed =
      confirm(

        `Clear all messages and memory from "${chat.title}"? ${isGroupCharacter(currentCharacter) ? "The group" : "The character"} will stay.`

      );


    if (
      !confirmed
    ) {

      closeChatMenu();

      return;

    }


    if (
      isPrivateChat(
        characterId,
        chatId
      )
    ) {

      chat.messages.forEach(

        message =>
          deleteMediaForAttachment(
            message.attachment
          )

      );


      mutateStoredChat(

        characterId,

        chatId,

        stored => {

          stored.title =
            "New Chat";

          stored.messages =
            [];

          stored.memory =
            createEmptyMemory();

        }

      );


      closeChatMenu();

      closeMemoryViewer();

      renderMessages();

      renderChatHistory();


      messageInput.value =
        "";


      clearPendingAttachment();

      autoGrowMessageInput();

      messageInput.focus({
      preventScroll: true
    });

      return;

    }


    const chats =
      getCharacterChats(
        characterId
      );


    const index =
      chats.findIndex(

        item =>
          item.id ===
          chatId

      );


    if (
      index === -1
    ) {

      return;

    }


    chats[index]
      .messages
      .forEach(

        message =>
          deleteMediaForAttachment(
            message.attachment
          )

      );


    chats[index] = {

      ...chats[index],

      title:
        "New Chat",

      messages:
        [],

      memory:
        createEmptyMemory(),

      updatedAt:
        Date.now()

    };


    saveCharacterChats(
      characterId,
      chats
    );


    localStorage.setItem(

      getActiveChatKey(
        characterId
      ),

      chatId

    );


    closeChatMenu();

    closeMemoryViewer();

    renderMessages();

    renderChatHistory();


    messageInput.value =
      "";


    clearPendingAttachment();


    autoGrowMessageInput();

    messageInput.focus({
      preventScroll: true
    });

  }

);



function getEntitySavedChats(
  entityId
) {

  return getCharacterChats(
    entityId
  );

}


function removeEntityStorage(
  entityId
) {

  const chats =
    getEntitySavedChats(
      entityId
    );


  chats.forEach(

    chat => {

      chat.messages.forEach(

        message =>
          deleteMediaForAttachment(
            message.attachment
          )

      );

    }

  );


  removeAppDataValue(
    getChatsKey(
      entityId
    )
  );


  localStorage.removeItem(
    getActiveChatKey(
      entityId
    )
  );


  localStorage.removeItem(
    getOldChatKey(
      entityId
    )
  );

}


function removeGroupResponderStorage(
  groupId
) {

  localStorage.removeItem(
    getGroupResponderKey(
      groupId
    )
  );

}


function buildGroupAfterMemberRemoval(
  group,
  removedCharacterId
) {

  const memberIds =
    (group.memberIds || [])
      .filter(

        memberId =>
          String(memberId) !==
          String(removedCharacterId)

      );


  if (
    memberIds.length < 2
  ) {

    return null;

  }


  const members =
    memberIds
      .map(
        getCharacterById
      )
      .filter(Boolean);


  return normalizeCharacter({

    ...group,

    memberIds,

    bio:
      `Group chat with ${members.map(member => member.name).join(", ")}`,

    description:
      `Group chat with ${members.map(member => member.name).join(", ")}`

  });

}


function deleteGroupPermanently(
  group
) {

  if (
    !group ||
    !isGroupCharacter(
      group
    )
  ) {

    return;

  }


  if (
    getTemporaryPrivateChat(
      group.id
    )
  ) {

    discardPrivateChat();

  }


  removeEntityStorage(
    group.id
  );


  removeGroupResponderStorage(
    group.id
  );


  characters =
    characters.filter(

      item =>
        String(item.id) !==
        String(group.id)

    );


  saveCharacters();

}


function deleteStandaloneCharacterPermanently(
  character
) {

  if (
    !character ||
    isGroupCharacter(
      character
    )
  ) {

    return;

  }


  if (
    getTemporaryPrivateChat(
      character.id
    )
  ) {

    discardPrivateChat();

  }


  removeEntityStorage(
    character.id
  );


  const groups =
    getGroups();


  const groupsToDelete =
    [];


  const groupsToUpdate =
    [];


  groups.forEach(

    group => {

      if (
        !(group.memberIds || [])
          .some(
            memberId =>
              String(memberId) ===
              String(character.id)
          )
      ) {

        return;

      }


      const updatedGroup =
        buildGroupAfterMemberRemoval(
          group,
          character.id
        );


      if (!updatedGroup) {

        groupsToDelete.push(
          group
        );

      }

      else {

        groupsToUpdate.push(
          updatedGroup
        );

      }

    }

  );


  groupsToDelete.forEach(

    group => {

      removeEntityStorage(
        group.id
      );


      removeGroupResponderStorage(
        group.id
      );

    }

  );


  groupsToUpdate.forEach(

    group => {

      const responderKey =
        getGroupResponderKey(
          group.id
        );


      const savedResponderId =
        localStorage.getItem(
          responderKey
        );


      if (
        savedResponderId &&
        !group.memberIds
          .some(
            memberId =>
              String(memberId) ===
              String(savedResponderId)
          )
      ) {

        localStorage.setItem(
          responderKey,
          String(
            group.memberIds[0]
          )
        );

      }

    }

  );


  const groupsToDeleteIds =
    new Set(
      groupsToDelete.map(
        group =>
          String(group.id)
      )
    );


  const updatedGroupsById =
    new Map(
      groupsToUpdate.map(
        group => [
          String(group.id),
          group
        ]
      )
    );


  characters =
    characters
      .filter(

        item =>
          String(item.id) !==
            String(character.id) &&
          !groupsToDeleteIds.has(
            String(item.id)
          )

      )
      .map(

        item =>
          updatedGroupsById.get(
            String(item.id)
          ) ||
          item

      );


  saveCharacters();

}


function describeCharacterGroupImpact(
  character
) {

  const affectedGroups =
    getGroups()
      .filter(

        group =>
          (group.memberIds || [])
            .some(
              memberId =>
                String(memberId) ===
                String(character.id)
            )

      );


  if (!affectedGroups.length) {

    return "";

  }


  const deletedGroups =
    affectedGroups
      .filter(

        group =>
          (group.memberIds || [])
            .filter(
              memberId =>
                String(memberId) !==
                String(character.id)
            )
            .length < 2

      );


  const updatedGroups =
    affectedGroups.length -
    deletedGroups.length;


  const parts =
    [];


  if (updatedGroups) {

    parts.push(
      `${updatedGroups} group${updatedGroups === 1 ? "" : "s"} will stay, but this character will be removed from ${updatedGroups === 1 ? "it" : "them"}.`
    );

  }


  if (deletedGroups.length) {

    parts.push(
      `${deletedGroups.length} group${deletedGroups.length === 1 ? "" : "s"} will also be deleted because fewer than two members would remain.`
    );

  }


  return `\n\n${parts.join("\n")}`;

}


deleteEntityBtn?.addEventListener(

  "click",

  event => {

    event.preventDefault();

    event.stopPropagation();


    if (
      isSending ||
      !currentCharacter
    ) {

      return;

    }


    const entity =
      currentCharacter;


    const groupMode =
      isGroupCharacter(
        entity
      );


    const impactText =
      groupMode
        ? ""
        : describeCharacterGroupImpact(
            entity
          );


    const confirmed =
      confirm(

        groupMode

          ? (
              `Delete group "${entity.name}" permanently?\n\n` +
              "This will delete the group and all of its saved conversations. " +
              "The individual characters inside the group will not be deleted."
            )

          : (
              `Delete character "${entity.name}" permanently?\n\n` +
              "This will delete the character and all of its saved conversations." +
              impactText
            )

      );


    if (!confirmed) {

      closeChatMenu();

      return;

    }


    closeChatMenu();

    closeMemoryViewer();

    clearPendingAttachment();


    if (groupMode) {

      deleteGroupPermanently(
        entity
      );

    }

    else {

      deleteStandaloneCharacterPermanently(
        entity
      );

    }


    currentChatId =
      null;


    currentCharacter =
      null;


    currentGroupResponderId =
      null;


    editingCharacterId =
      null;


    editingGroupId =
      null;


    showHomeView();

  }

);


deleteChatBtn.addEventListener(

  "click",

  event => {

    event.preventDefault();

    event.stopPropagation();


    if (
      isSending ||
      !currentCharacter ||
      !currentChatId
    ) {

      return;

    }


    const character =
      currentCharacter;


    const deletedChatId =
      currentChatId;


    const chat =
      getStoredChat(
        character.id,
        deletedChatId
      );


    if (!chat) {

      return;

    }


    const confirmed =
      confirm(

        isPrivateChat(
          character.id,
          deletedChatId
        )

          ? (
              isGroupCharacter(
                character
              )
                ? "Close this Private Group Chat? It is not saved, and this shared conversation will be permanently discarded."
                : "Close this Private Chat? It is not saved, and this conversation will be permanently discarded."
            )

          : `Delete "${chat.title}" permanently?`

      );


    if (
      !confirmed
    ) {

      closeChatMenu();

      return;

    }


    chat.messages.forEach(

      message =>
        deleteMediaForAttachment(
          message.attachment
        )

    );


    if (
      isPrivateChat(
        character.id,
        deletedChatId
      )
    ) {

      discardPrivateChat();

      closeChatMenu();

      closeMemoryViewer();

      clearPendingAttachment();


      const storedChats =
        getCharacterChats(
          character.id
        );


      if (
        storedChats.length
      ) {

        storedChats.sort(

          (a, b) =>
            b.updatedAt -
            a.updatedAt

        );


        openChat(
          character,
          storedChats[0].id
        );

      }

      else {

        currentChatId =
          null;

        currentCharacter =
          null;

        showHomeView();

      }


      renderChatHistory();

      return;

    }


    const remainingChats =
      getCharacterChats(
        character.id
      )
        .filter(

          item =>
            item.id !==
            deletedChatId

        );


    saveCharacterChats(

      character.id,

      remainingChats

    );


    closeChatMenu();

    closeMemoryViewer();

    clearPendingAttachment();


    if (
      remainingChats.length
    ) {

      remainingChats.sort(

        (a, b) =>
          b.updatedAt -
          a.updatedAt

      );


      const nextChat =
        remainingChats[0];


      localStorage.setItem(

        getActiveChatKey(
          character.id
        ),

        nextChat.id

      );


      currentChatId =
        nextChat.id;


      openChat(

        character,

        nextChat.id

      );

    }

    else {

      localStorage.removeItem(

        getActiveChatKey(
          character.id
        )

      );


      currentChatId =
        null;


      currentCharacter =
        null;


      showHomeView();

    }


    renderChatHistory();

  }

);


function saveMessageToChat(
  characterId,
  chatId,
  message
) {

  let savedMessage =
    null;


  mutateStoredChat(

    characterId,

    chatId,

    chat => {

      savedMessage =
        normalizeMessage(
          message
        );


      chat.messages.push(
        savedMessage
      );

    }

  );


  return savedMessage;

}


async function requestCharacterReply(
  character,
  chatId,
  messagesOverride = null,
  storageCharacterId = null,
  options = {}
) {

  const ownerId =
    storageCharacterId ||
    character.id;


  const conversationOwner =
    characters.find(
      item =>
        String(item.id) ===
          String(ownerId)
    ) ||
    currentCharacter;


  const groupMode =
    isGroupCharacter(
      conversationOwner
    );


  const chat =
    getStoredChat(
      ownerId,
      chatId
    );


  if (!chat) {

    throw new Error(
      "Chat not found"
    );

  }


  const timeline =
    messagesOverride ||
    getActiveMessages(
      chat
    );

  const recentMessages =
    timeline
      .slice(
        -CHAT_RECENT_LIMIT
      );

  // Older parts of a long chat the model would otherwise not see: how it
  // began, and lines related to what the user just said (chat-recall.js).
  const historyLines =
    timeline.map(message => {
      const normalized = normalizeMessage(message);
      return { sender: normalized.sender, text: getMessageText(normalized) };
    });

  const latestUserText =
    [...historyLines].reverse().find(message => message.sender === "user")?.text || "";

  const earlierChat = {
    opening:
      window.ChatiRecall?.opening(historyLines, recentMessages.length) || [],
    recall:
      window.ChatiRecall?.recall(historyLines, recentMessages.length, latestUserText) || []
  };


  const activeMessages =
    [];


  for (
    let index = 0;
    index < recentMessages.length;
    index += 1
  ) {

    const normalized =
      normalizeMessage(
        recentMessages[index]
      );


    const isLatestMessage =
      index ===
      recentMessages.length - 1;


    activeMessages.push({

      ...normalized,

      text:
        groupMode &&
        normalized.sender ===
          "character"
          ? `${normalized.characterName || getCharacterById(normalized.characterId)?.name || "Character"}: ${getMessageText(normalized)}`
          : getMessageText(
              normalized
            ),

      attachment:
        isLatestMessage
          ? await hydrateAttachmentForApi(
              normalized.attachment
            )
          : null

    });

  }


  if (
    !activeMessages.length
  ) {

    throw new Error(
      "Conversation is empty"
    );

  }


  const groupContinuation =
    Boolean(
      groupMode &&
      options?.groupContinuation
    );


  if (groupContinuation) {

    activeMessages.push({
      sender:
        "user",

      text:
        `[GROUP TURN CONTROL] The user selected ${character.name} as the next speaker. This is invisible interface control, not in-world dialogue or an action. ${character.name} should continue naturally from the latest real message or event in the shared group scene. If another participant just addressed or questioned ${character.name}, respond to that participant when appropriate.`,

      attachment:
        null
    });

  }


  const requestCharacter =
    groupMode
      ? {
          ...character,
          instructions:
            [
              character.instructions || "",
              buildGroupContextInstructions(
                character,
                conversationOwner
              )
            ]
              .filter(Boolean)
              .join("\n\n")
        }
      : character;


  // Canon voice card (canon-voice.js): how this character really talks in
  // their story. In a group, each speaking member sends their own card.
  const canonProfile =
    await (
      window.ChatiCanon
        ?.cardFor(
          character
        )
        .catch(() => "")
    ) ||
    "";

  // If the server never starts answering (a stuck media analysis, a dropped
  // connection), give up instead of leaving the chat frozen.
  const replyAbort =
    new AbortController();

  const replyStartTimer =
    setTimeout(
      () => replyAbort.abort(),
      CHAT_REPLY_START_TIMEOUT_MS
    );

  const response =
    await fetch(

      "/api/chat",

      {
        method:
          "POST",

        signal:
          replyAbort.signal,

        headers: {
          "Content-Type":
            "application/json"
        },

        body:
          JSON.stringify({

            character:

              canonProfile

                ? {

                    ...requestCharacter,

                    canonProfile

                  }

                : requestCharacter,

            messages:
              activeMessages,

            memory:
              createMemoryPayload(
                chat.memory
              ),

            roleplayLevel:
              normalizeRoleplayLevel(
                roleplayLevel
              ),

            matureContent:
              isMatureContentEnabled(),

            contentLevel:
              getContentLevel(),

            replyLanguage:
              typeof window.getReplyLanguage === "function"
                ? window.getReplyLanguage()
                : "auto",
            replyLength:
              typeof window.getReplyLength === "function"
                ? window.getReplyLength()
                : "medium",

            groupContinuation,

            earlierChat

          })
      }

    )
    .catch(error => {

      throw error?.name === "AbortError"
        ? new Error(
            "The character took too long to answer. Try again."
          )
        : error;

    })
    .finally(() =>
      clearTimeout(
        replyStartTimer
      )
    );


  if (
    !response.ok
  ) {

    let error =
      "Something went wrong.";


    try {

      const data =
        await response.json();


      error =
        data.error ||
        error;

    }

    catch {

      // ignore bad error body

    }


    throw new Error(
      error
    );

  }


  return readAIStream(
    response,
    character
  );

}


async function continueGroupConversationAs(
  member
) {

  if (
    !member ||
    !currentCharacter ||
    !isGroupCharacter(
      currentCharacter
    ) ||
    !currentChatId ||
    isSending
  ) {

    return;

  }


  if (
    messageInput?.value?.trim() ||
    pendingAttachment
  ) {

    return;

  }


  const group = {
    ...currentCharacter
  };


  const chatId =
    currentChatId;


  const chat =
    getStoredChat(
      group.id,
      chatId
    );


  if (
    !chat ||
    !getActiveMessages(
      chat
    ).length
  ) {

    return;

  }


  currentGroupResponderId =
    member.id;


  if (
    !isCurrentChatPrivate()
  ) {

    localStorage.setItem(
      getGroupResponderKey(
        group.id
      ),
      String(member.id)
    );

  }


  renderGroupResponderBar();

  setSendingState(
    true
  );

  showTypingIndicator();


  try {

    const {
      text:
        reply,

      row:
        temporaryRow
    } =
      await requestCharacterReply(
        member,
        chatId,
        null,
        group.id,
        {
          groupContinuation:
            true
        }
      );


    removeTypingIndicator();


    if (!reply) {

      throw new Error(
        "Empty response"
      );

    }


    temporaryRow
      ?.remove();


    const savedReply =
      saveMessageToChat(
        group.id,
        chatId,
        {
          sender:
            "character",

          characterId:
            member.id,

          characterName:
            member.name,

          text:
            reply,

          variants: [
            reply
          ],

          activeVariant:
            0,

          time:
            Date.now()
        }
      );


    recentlyCompletedMessageId =
      savedReply?.id ||
      null;


    renderMessages();


    recentlyCompletedMessageId =
      null;


    renderChatHistory();


    updateMemoryForChat(
      group,
      chatId
    );

  }

  catch (error) {

    removeTypingIndicator();


    document
      .querySelector(
        ".message.streaming"
      )
      ?.closest(
        ".message-row"
      )
      ?.remove();


    console.error(
      "Group continuation error:",
      error
    );


    addSystemMessage(
      "Could not generate the next group response right now."
    );

  }

  finally {

    setSendingState(
      false
    );


    setTimeout(
      () => {

        if (!isSending) {

          renderMessages();

        }

      },
      620
    );


    messageInput.focus({
      preventScroll: true
    });

  }

}


function setSendingState(
  value
) {

  isSending =
    value;


  messageInput.disabled =
    value;


  sendBtn.disabled =
    value;


  if (newChatBtn) {

    newChatBtn.disabled =
      value;

  }


  if (newNormalChatBtn) {

    newNormalChatBtn.disabled =
      value;

  }


  if (newPrivateChatBtn) {

    newPrivateChatBtn.disabled =
      value;

  }


  if (value) {

    closeNewChatMenu();

  }


  if (
    isGroupCharacter(
      currentCharacter
    )
  ) {

    renderGroupResponderBar();

  }


  if (mediaMenuBtn) {

    mediaMenuBtn.disabled =
      value;

  }


  for (
    const input of [
      imageInput,
      audioInput,
      videoInput
    ]
  ) {

    if (input) {

      input.disabled =
        value;

    }

  }


  if (attachmentNote) {

    attachmentNote.disabled =
      value;

  }


  if (removeAttachmentBtn) {

    removeAttachmentBtn.disabled =
      value;

  }


  if (value) {

    closeMediaAttachMenu();

  }


  document
    .querySelectorAll(
      ".message-tool-btn"
    )
    .forEach(

      button => {

        if (value) {

          button.disabled =
            true;

        }

      }

    );

}


function autoGrowMessageInput() {

  messageInput.style.height =
    "auto";


  const height =
    Math.min(

      messageInput.scrollHeight,

      180

    );


  messageInput.style.height =
    `${height}px`;


  messageInput.style.overflowY =
    messageInput.scrollHeight >
    180

      ? "auto"

      : "hidden";

}


messageInput.addEventListener(
  "input",
  autoGrowMessageInput
);


messageInput.addEventListener(

  "keydown",

  event => {

    if (
      event.key ===
        "Enter" &&
      !event.shiftKey &&
      !event.isComposing
    ) {

      event.preventDefault();


      if (
        !isSending &&
        (
          messageInput
            .value
            .trim() ||
          pendingAttachment
        )
      ) {

        chatForm.requestSubmit();

      }

    }

  }

);


function addSystemMessage(
  text
) {

  const row =
    document.createElement(
      "div"
    );


  row.className =
    "message-row system";


  const bubble =
    document.createElement(
      "div"
    );


  bubble.className =
    "message system";


  bubble.textContent =
    text;


  row.appendChild(
    bubble
  );


  messages.appendChild(
    row
  );


  scrollToBottom();

}


chatForm.addEventListener(

  "submit",

  async event => {

    event.preventDefault();


    if (
      !currentCharacter ||
      !currentChatId ||
      isSending
    ) {

      return;

    }


    const text =
      messageInput
        .value
        .trim();


    const note =
      attachmentNote
        ?.value
        ?.trim() ||
      "";


    if (
      !text &&
      !pendingAttachment
    ) {

      return;

    }


    const attachment =
      pendingAttachment

        ? {
            ...pendingAttachment,
            note
          }

        : null;


    const character = {
      ...currentCharacter
    };


    const responseCharacter =
      isGroupCharacter(
        character
      )
        ? getSelectedGroupResponder()
        : character;


    if (
      isGroupCharacter(
        character
      ) &&
      !responseCharacter
    ) {

      alert(
        "This group has no available character to respond."
      );


      return;

    }


    const chatId =
      currentChatId;


    let sentUserMessageId =
      null;


    mutateStoredChat(

      character.id,

      chatId,

      chat => {

        const userMessage =
          normalizeMessage({

            sender:
              "user",

            text,

            attachment,

            time:
              Date.now()

          });


        sentUserMessageId =
          userMessage.id;


        chat.messages.push(
          userMessage
        );


        if (
          chat.title ===
            "New Chat" &&
          chat.messages.length ===
            1
        ) {

          chat.title =
            makeChatTitle(
              text ||
              note ||
              "Media reference"
            );

        }

      }

    );


    messageInput.value =
      "";


    clearPendingAttachment({
      deleteStored:
        false
    });


    autoGrowMessageInput();


    recentlyAddedMessageId =
      sentUserMessageId;


    renderMessages();


    recentlyAddedMessageId =
      null;


    renderChatHistory();

    setSendingState(
      true
    );

    showTypingIndicator();


    try {

      const {
        text:
          reply,

        row:
          temporaryRow
      } =
        await requestCharacterReply(

          responseCharacter,

          chatId,

          null,

          character.id

        );


      removeTypingIndicator();


      if (!reply) {

        throw new Error(
          "Empty response"
        );

      }


      temporaryRow
        ?.remove();


      const savedReply =
        saveMessageToChat(

          character.id,

          chatId,

          {
            sender:
              "character",

            characterId:
              isGroupCharacter(
                character
              )
                ? responseCharacter.id
                : null,

            characterName:
              isGroupCharacter(
                character
              )
                ? responseCharacter.name
                : character.name,

            text:
              reply,

            variants: [
              reply
            ],

            activeVariant:
              0,

            time:
              Date.now()
          }

        );


      recentlyCompletedMessageId =
        savedReply?.id ||
        null;


      renderMessages();


      recentlyCompletedMessageId =
        null;


      renderChatHistory();


      updateMemoryForChat(

        character,

        chatId

      );

    }

    catch (error) {

      removeTypingIndicator();


      document
        .querySelector(
          ".message.streaming"
        )
        ?.closest(
          ".message-row"
        )
        ?.remove();


      console.error(
        "Chat error:",
        error
      );


      addSystemMessage(
        "Could not generate a response right now."
      );

    }

    finally {

      setSendingState(
        false
      );


      setTimeout(

        () => {

          if (!isSending) {

            renderMessages();

          }

        },

        620

      );


      messageInput.focus({
      preventScroll: true
    });

    }

  }

);


async function regenerateMessage(
  messageId
) {

  if (
    isSending ||
    !currentCharacter ||
    !currentChatId
  ) {

    return;

  }


  const character = {
    ...currentCharacter
  };


  const chatId =
    currentChatId;


  const chat =
    getStoredChat(
      character.id,
      chatId
    );


  if (!chat) {

    return;

  }


  const index =
    chat.messages
      .findIndex(

        message =>
          message.id ===
          messageId

      );


  if (
    index === -1 ||
    chat.messages[index]
      .sender !==
      "character"
  ) {

    return;

  }


  const targetMessage =
    normalizeMessage(
      chat.messages[index]
    );


  const responseCharacter =
    isGroupCharacter(
      character
    )
      ? (
          getCharacterById(
            targetMessage.characterId
          ) ||
          getSelectedGroupResponder()
        )
      : character;


  if (!responseCharacter) {

    alert(
      "That group character is no longer available."
    );


    return;

  }


  const laterCount =
    chat.messages.length -
    index -
    1;


  if (
    laterCount > 0 &&
    !confirm(

      `Generate a new version here? ${laterCount} later message${laterCount === 1 ? "" : "s"} will be removed after the new version succeeds.`

    )
  ) {

    return;

  }


  const requestHistory =
    chat.messages
      .slice(
        0,
        index
      )
      .map(
        normalizeMessage
      );


  if (
    !requestHistory.length
  ) {

    alert(
      "There is no user message before this response."
    );


    return;

  }


  setSendingState(
    true
  );


  // Regenerating the latest reply: hide the old bubble so the new one
  // streams into the same spot instead of below it (and then jumping up).
  const replacedRow =
    laterCount === 0
      ? [...messages.querySelectorAll(".message-row[data-message-id]")]
          .find(row => row.dataset.messageId === String(messageId)) || null
      : null;

  if (replacedRow) {

    replacedRow.style.display =
      "none";

  }


  showTypingIndicator();


  try {

    const {
      text:
        reply,

      row:
        temporaryRow
    } =
      await requestCharacterReply(

        responseCharacter,

        chatId,

        requestHistory,

        character.id

      );


    removeTypingIndicator();


    if (!reply) {

      throw new Error(
        "Empty response"
      );

    }


    temporaryRow
      ?.remove();


    mutateStoredChat(

      character.id,

      chatId,

      stored => {

        const target =
          stored.messages.find(

            message =>
              message.id ===
              messageId

          );


        if (!target) {

          return;

        }


        const normalized =
          normalizeMessage(
            target
          );


        target.variants = [

          ...normalized.variants,

          reply

        ];


        target.activeVariant =
          target.variants.length -
          1;


        target.text =
          reply;


        if (
          laterCount > 0
        ) {

          const targetIndex =
            stored.messages
              .findIndex(

                message =>
                  message.id ===
                  messageId

              );


          stored.messages =
            stored.messages.slice(

              0,

              targetIndex + 1

            );


          removePinsForMissingMessages(
            stored
          );

        }


        syncPinsForMessage(

          stored,

          messageId

        );

      }

    );


    recentlyCompletedMessageId =
      messageId;


    renderMessages();


    recentlyCompletedMessageId =
      null;


    renderChatHistory();


    rebuildMemoryAfterHistoryChange(

      character,

      chatId

    );

  }

  catch (error) {

    if (replacedRow) {

      replacedRow.style.display =
        "";

    }


    removeTypingIndicator();


    document
      .querySelector(
        ".message.streaming"
      )
      ?.closest(
        ".message-row"
      )
      ?.remove();


    console.error(
      "Regenerate error:",
      error
    );


    addSystemMessage(
      "Could not regenerate the response right now."
    );

  }

  finally {

    setSendingState(
      false
    );


    setTimeout(

      () => {

        if (!isSending) {

          renderMessages();

        }

      },

      620

    );


    messageInput.focus({
      preventScroll: true
    });

  }

}


document.addEventListener(

  "click",

  event => {

    if (
      !event.target.closest(
        ".chat-menu-wrapper"
      )
    ) {

      closeChatMenu();

    }


    if (
      !event.target.closest(
        "#newChatMenuWrapper"
      )
    ) {

      closeNewChatMenu();

    }


    if (
      !event.target.closest(
        "#mediaMenuWrapper"
      )
    ) {

      closeMediaAttachMenu();

    }


    if (
      !event.target.closest(
        "#messageContextMenu"
      )
    ) {

      closeMessageContextMenu();

    }

  }

);


document.addEventListener(

  "scroll",

  closeMessageContextMenu,

  true

);


window.addEventListener(

  "resize",

  closeMessageContextMenu

);


document.addEventListener(

  "keydown",

  event => {

    if (
      event.key ===
      "Escape"
    ) {

      closeCreateChoice();

      closeSettings();

      closeMemoryViewer();

      closeChatMenu();

      closeNewChatMenu();

      closeMessageContextMenu();

      closeMediaAttachMenu();

    }

  }

);


// =========================
// V3.7.2.2 FULL-SCREEN LIGHT CINEMATIC SPLASH
// =========================

function initializeCinematicSplash() {

  const splash =
    document.getElementById(
      "cinematicSplash"
    );


  if (!splash) {

    document.body
      .classList
      .remove(
        "splash-active"
      );

    return;

  }


  if (
    document.documentElement
      .classList
      .contains(
        "splash-skip"
      )
  ) {

    splash.remove();

    document.body
      .classList
      .remove(
        "splash-active"
      );

    return;

  }


  try {

    localStorage.setItem(
      "chatiSplashSeenV1",
      "1"
    );

  }

  catch (_) {}


  const reducedMotion =
    window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;


  // First visit only: a short brand moment, never a long wait.
  const holdDuration =
    reducedMotion
      ? 400
      : 1400;


  const exitDuration =
    reducedMotion
      ? 300
      : 800;


  let dismissed = false;


  const dismissSplash = () => {

    if (dismissed) {

      return;

    }


    dismissed = true;


    splash
      .classList
      .add(
        "is-leaving"
      );


    document.body
      .classList
      .remove(
        "splash-active"
      );


    window.setTimeout(

      () => {

        splash.remove();

      },

      exitDuration

    );

  };


  window.setTimeout(
    dismissSplash,
    holdDuration
  );


  splash.addEventListener(
    "pointerdown",
    dismissSplash,
    { once: true }
  );


  // Safety escape: never let a splash animation trap the app.
  window.setTimeout(

    () => {

      if (
        document.body
          .classList
          .contains(
            "splash-active"
          )
      ) {

        dismissSplash();

      }

    },

    2600

  );

}


async function initializeChatiAI() {

  await initializeAppDataStorage();


  try {

    const storedCharacters =
      JSON.parse(
        getAppDataValue(
          "chatiCharacters"
        ) ||
        "[]"
      );


    characters =
      Array.isArray(
        storedCharacters
      )
        ? storedCharacters.map(
            normalizeCharacter
          )
        : [];

  }

  catch (
    error
  ) {

    console.error(
      "Could not load saved characters:",
      error
    );

    characters = [];

  }


  autoGrowMessageInput();

  saveCharacters();

  setSidebarCollapsed(
    getSidebarCollapsedPreference(),
    {
      persist: false
    }
  );

  updateSidebarSearchClear();
  renderRoleplayLevelSettings();
  setSidebarViewState(
    "chats"
  );
  updateSidebarPrivateStatus(
    false
  );

  updateMobileViewportHeight();
  syncMobileShellState();

  renderCharacters();
  renderGroups();

  renderChatHistory();

}


// =========================
// MATURE CONTENT (18+) SETTING
// =========================

const MATURE_CONTENT_KEY =
  "chatiMatureContentV1";


// Someone on this device confirmed they are an adult (asked once, the first
// time a character is switched to No Filter; the old Settings switch counts).
const ADULT_CONFIRMED_KEY =
  "chatiAdultConfirmedV1";

function isAdultConfirmed() {

  try {

    return localStorage.getItem(ADULT_CONFIRMED_KEY) === "yes" ||
      localStorage.getItem(MATURE_CONTENT_KEY) === "on";

  }

  catch (_) {

    return false;

  }

}

// Unfiltered replies only for a character or group switched to No Filter, and only
// after the adult confirmation. The rule about minors applies always
// (server.js buildContentRules).
// Filter (main model), No Filter (fights and dark themes, Grok) or Adult
// (explicit), per character or group. Groups have their own switches (Edit
// group); the members' switches do not apply inside a group.
function getContentLevel(
  character = currentCharacter
) {

  if (
    !character ||
    character.noFilter !== true ||
    !isAdultConfirmed()
  ) {

    return "filter";

  }

  return character.adultContent === true &&
    hasAcceptedAdultTerms()
    ? "adult"
    : "noFilter";

}

// Explicit content (chat, images, Chati): Adult mode only.
function isMatureContentEnabled(
  character = currentCharacter
) {

  return getContentLevel(
    character
  ) === "adult";

}

// Adult mode: terms accepted on this device (18+ and the rules).
const ADULT_TERMS_KEY =
  "chatiAdultTermsV1";

function hasAcceptedAdultTerms() {

  try {

    return Boolean(
      JSON.parse(
        localStorage.getItem(ADULT_TERMS_KEY) || "null"
      )?.acceptedAt
    );

  }

  catch (_) {

    return false;

  }

}

// The terms dialog; resolves true only when the box is ticked and
// "I agree" is pressed.
function askAdultTerms() {

  const dialog =
    document.getElementById(
      "adultTermsDialog"
    );

  const check =
    document.getElementById(
      "adultTermsCheck"
    );

  const accept =
    document.getElementById(
      "adultTermsAccept"
    );

  const cancel =
    document.getElementById(
      "adultTermsCancel"
    );

  if (
    !dialog ||
    !check ||
    !accept ||
    !cancel
  ) {

    return Promise.resolve(false);

  }

  check.checked = false;
  accept.disabled = true;
  dialog.classList.remove("hidden");
  dialog.setAttribute("aria-hidden", "false");

  return new Promise(resolve => {

    const done = agreed => {

      dialog.classList.add("hidden");
      dialog.setAttribute("aria-hidden", "true");
      check.onchange = null;
      accept.onclick = null;
      cancel.onclick = null;
      dialog.onclick = null;

      if (agreed) {

        try {

          localStorage.setItem(
            ADULT_TERMS_KEY,
            JSON.stringify({
              version: 1,
              acceptedAt: new Date().toISOString()
            })
          );

          localStorage.setItem(
            ADULT_CONFIRMED_KEY,
            "yes"
          );

        }

        catch (_) {}

      }

      resolve(agreed);

    };

    check.onchange = () => {

      accept.disabled =
        !check.checked;

    };

    accept.onclick = () => {

      if (check.checked) {

        done(true);

      }

    };

    cancel.onclick = () =>
      done(false);

    dialog.onclick = event => {

      if (event.target === dialog) {

        done(false);

      }

    };

  });

}

// Filter / No Filter switches: Edit character and Edit group.
const FILTER_SWITCHES = {
  character: ["characterNoFilterToggle", "characterFilterLabel", "characterFilterNote"],
  group: ["groupNoFilterToggle", "groupFilterLabel", "groupFilterNote"]
};

function setNoFilterToggle(
  on,
  which = "character"
) {

  const [toggleId, labelId, noteId] =
    FILTER_SWITCHES[which];

  const toggle =
    document.getElementById(
      toggleId
    );

  if (!toggle) {

    return;

  }

  toggle.setAttribute(
    "aria-checked",
    on ? "true" : "false"
  );

  toggle.classList.toggle(
    "is-on",
    Boolean(on)
  );

  const label =
    document.getElementById(
      labelId
    );

  const note =
    document.getElementById(
      noteId
    );

  if (label) {

    label.textContent =
      on ? "No Filter" : "Filter";

  }

  if (note) {

    note.textContent =
      on
        ? "Replies are not filtered."
        : "Replies stay filtered.";

  }

}

function isNoFilterToggleOn(
  which = "character"
) {

  return document
    .getElementById(
      FILTER_SWITCHES[which][0]
    )
    ?.getAttribute(
      "aria-checked"
    ) === "true";

}

// Adult switches (explicit), under Filter / No Filter.
const ADULT_SWITCHES = {
  character: ["characterAdultToggle", "characterAdultNote"],
  group: ["groupAdultToggle", "groupAdultNote"]
};

function setAdultToggle(
  on,
  which = "character"
) {

  const [toggleId, noteId] =
    ADULT_SWITCHES[which];

  const toggle =
    document.getElementById(
      toggleId
    );

  if (!toggle) {

    return;

  }

  toggle.setAttribute(
    "aria-checked",
    on ? "true" : "false"
  );

  toggle.classList.toggle(
    "is-on",
    Boolean(on)
  );

  const note =
    document.getElementById(
      noteId
    );

  if (note) {

    note.textContent =
      on
        ? "Explicit scenes are allowed (18+)."
        : "Explicit scenes stay off.";

  }

}

function isAdultToggleOn(
  which = "character"
) {

  return document
    .getElementById(
      ADULT_SWITCHES[which][0]
    )
    ?.getAttribute(
      "aria-checked"
    ) === "true";

}

Object.keys(ADULT_SWITCHES).forEach(which => {

  document
    .getElementById(
      ADULT_SWITCHES[which][0]
    )
    ?.addEventListener(
      "click",
      async () => {

        const turningOn =
          !isAdultToggleOn(
            which
          );

        if (
          turningOn &&
          !hasAcceptedAdultTerms() &&
          !(await askAdultTerms())
        ) {

          return;

        }

        setAdultToggle(
          turningOn,
          which
        );

        // Adult works on top of No Filter.
        if (turningOn) {

          setNoFilterToggle(
            true,
            which
          );

        }

      }
    );

});

Object.keys(FILTER_SWITCHES).forEach(which => {

  document
    .getElementById(
      FILTER_SWITCHES[which][0]
    )
    ?.addEventListener(
      "click",
      () => {

        const turningOn =
          !isNoFilterToggleOn(
            which
          );

        if (
          turningOn &&
          !isAdultConfirmed()
        ) {

          if (
            !window.confirm(
              "No Filter is only for adults.\n\nConfirm that you are 18 years or older."
            )
          ) {

            return;

          }

          try {

            localStorage.setItem(
              ADULT_CONFIRMED_KEY,
              "yes"
            );

          }

          catch (_) {}

        }

        setNoFilterToggle(
          turningOn,
          which
        );

        // Without No Filter there is no Adult.
        if (!turningOn) {

          setAdultToggle(
            false,
            which
          );

        }

      }
    );

});


// =========================
// IN-PLACE REFRESH AFTER CLOUD SYNC
// =========================

// Cloud sync writes straight to IndexedDB. Instead of reloading the whole
// page, re-read that data and redraw what the user is looking at.
// Returns false when it is not a good moment (a reply is still streaming),
// so the caller can try again later.
async function refreshFromSyncedStorage() {

  if (isSending) {

    return false;

  }


  try {

    await appDataWriteQueue;

  }

  catch (_) {}


  if (
    !appDataFallbackToLocalStorage
  ) {

    await loadAppDataCacheFromIndexedDB();

  }


  try {

    const storedCharacters =
      JSON.parse(
        getAppDataValue(
          "chatiCharacters"
        ) ||
        "[]"
      );


    if (
      Array.isArray(
        storedCharacters
      )
    ) {

      characters =
        storedCharacters.map(
          normalizeCharacter
        );

    }

  }

  catch (
    error
  ) {

    console.warn(
      "Could not reload synced characters:",
      error
    );

  }


  if (currentCharacter) {

    currentCharacter =
      characters.find(
        character =>
          String(character.id) ===
          String(currentCharacter.id)
      ) ||
      currentCharacter;

  }


  renderCharacters();
  renderGroups();
  renderChatHistory();


  if (
    currentCharacter &&
    currentChatId
  ) {

    const followLatest =
      isMessagesNearBottom();

    const previousScrollTop =
      messages.scrollTop;


    renderMessages();


    if (!followLatest) {

      messages.scrollTop =
        previousScrollTop;

    }

  }


  return true;

}


window.ChatiRefreshFromStorage =
  refreshFromSyncedStorage;


initializeCinematicSplash();
initializeInstallExperience();
void initializeChatiAI();
