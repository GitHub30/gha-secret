"use strict";

const translations = {
  en: {
    languageLabel: "Language",
    copyKey: "Copy public key",
    rotateKey: "Generate new key", downloadPublicKey: "Download public key", downloadPrivateKey: "Download private key",
    workflowLabel: ".github/workflows/secret.yml", workflowInstruction: "Add this file to your repository at .github/workflows/secret.yml, then run it from GitHub Actions.", copyWorkflow: "Copy workflow", copyWorkflowPath: "Copy workflow file path", copySteps: "Copy steps",
    heroEyebrow: "BROWSER-BASED SECRET REVIEW",
    heroTitle: "View workflow-provided secrets, privately.",
    heroDescription: "Create an encrypted link from a value passed by your workflow, then decrypt it only in the browser that holds its private key.",
    heroNoteTitle: "Your private key stays in this browser",
    heroNoteDescription: "Download a backup. GitHub Pages project sites share an origin, so only use this site from a trusted browser profile.",
    stepOneTitle: "Add the workflow", stepOneDescription: "Copy it into your repository.",
    stepTwoTitle: "Run the action", stepTwoDescription: "Start it from the Actions tab.",
    stepThreeTitle: "Open the link", stepThreeDescription: "Use this browser to decrypt it.",
    stepsLabel: "How to use this tool",
    workflowStep: "STEP 1 · ADD TO YOUR REPOSITORY",
    workflowHeading: "Copy this workflow into your repository",
    keyPreparing: "Preparing browser key…",
    keySavedHere: "Private key saved in this browser",
    workflowLoading: "Preparing workflow…",
    allSecretsWarning: "The sample passes every secret available to the job, including GITHUB_TOKEN. Edit it to pass only the values you intend to review.",
    keyManagementHeading: "Private key backup",
    keyManagementDescription: "Download it and store it somewhere safe; it is required to decrypt the link.",
    keyGenerated: "New key generated and saved.",
    legacyKey: "This browser has a key from the older passphrase-protected version. Generate a new key to continue; old links will need the previous passphrase and key.",
    invalidKey: "The saved key is invalid. Generate a new key to continue.",
    downloadError: "Could not download the key. Try again in a secure browser context.",
    publicDownloaded: "Public key downloaded.", privateDownloaded: "Private key downloaded. Keep it secret.",
    decryptedLabel: "Secret value", copySecret: "Copy value",
    footer: "Client-side encryption · No analytics · No external assets", sourceLink: "Source code",
    copied: "Copied.", copyFailed: "Copy failed. Select and copy the text manually.",
    keyLocked: "No usable private key is available in this browser.",
    rotating: "Generating a new key…",
    restored: "This browser's public key restored.", noSecret: "Enter a secret value first.",
    noPublicKey: "Enter a valid public key.", tooLong: "Secret is too large (maximum 64 KiB).",
    encryptFailed: "Could not encrypt this value. Check the public key and try again.",
    linkReady: "Encrypted link ready. Keep it private; the URL contains ciphertext.",
    decryptNoKey: "This browser has no saved private key. The secret cannot be decrypted here.",
    decryptFailed: "This link is invalid, damaged, or encrypted for a different key.",
    decryptReady: "Decrypted in this browser only.", dbFailed: "Secure browser storage is unavailable. Use a recent browser with IndexedDB enabled.",
    copyUnavailable: "Clipboard access is unavailable. Select and copy the text manually.",
    themeToDark: "Switch to dark theme", themeToLight: "Switch to light theme"
  },
  ja: {
    languageLabel: "言語",
    copyKey: "公開鍵をコピー",
    rotateKey: "新しい鍵を生成", downloadPublicKey: "公開鍵をダウンロード", downloadPrivateKey: "秘密鍵をダウンロード",
    workflowLabel: ".github/workflows/secret.yml", workflowInstruction: "このファイルを対象リポジトリの .github/workflows/secret.yml に追加して、GitHub Actions から実行してください。", copyWorkflow: "ワークフローをコピー", copyWorkflowPath: "ワークフローファイルのパスをコピー", copySteps: "ステップをコピー",
    heroEyebrow: "ブラウザー内で完結するシークレット確認",
    heroTitle: "ワークフローから渡したシークレットを安全に確認",
    heroDescription: "ワークフローから渡された値の暗号化リンクを作成し、対応する秘密鍵を保存したブラウザーでのみ復号できます。",
    heroNoteTitle: "秘密鍵はこのブラウザーに保存されます",
    heroNoteDescription: "バックアップをダウンロードしてください。GitHub Pagesのプロジェクト間ではオリジンが共有されるため、信頼できるブラウザープロファイルでのみ使用してください。",
    stepOneTitle: "ワークフローを追加", stepOneDescription: "YAMLをリポジトリにコピーします。",
    stepTwoTitle: "Actionを実行", stepTwoDescription: "Actionsタブから起動します。",
    stepThreeTitle: "リンクを開く", stepThreeDescription: "このブラウザーで復号します。",
    stepsLabel: "このツールの使い方",
    workflowStep: "ステップ 1 · リポジトリに追加",
    workflowHeading: "このワークフローをリポジトリにコピー",
    keyPreparing: "ブラウザー鍵を準備しています…",
    keySavedHere: "秘密鍵はこのブラウザーに保存済み",
    workflowLoading: "ワークフローを準備しています…",
    allSecretsWarning: "生成例ではGITHUB_TOKENを含む、そのジョブで使えるすべてのシークレットを渡します。確認したい値だけを渡すよう編集してください。",
    keyManagementHeading: "秘密鍵のバックアップ",
    keyManagementDescription: "リンクの復号に必要です。ダウンロードして安全な場所に保管してください。",
    keyGenerated: "新しい鍵を生成して保存しました。",
    legacyKey: "このブラウザーには以前のパスフレーズ保護版の鍵があります。続行するには新しい鍵を生成してください。以前のリンクには旧パスフレーズと鍵が必要です。",
    invalidKey: "保存済みの鍵が無効です。新しい鍵を生成してください。",
    downloadError: "鍵をダウンロードできません。安全なブラウザー環境で再試行してください。",
    publicDownloaded: "公開鍵をダウンロードしました。", privateDownloaded: "秘密鍵をダウンロードしました。安全に保管してください。",
    decryptedLabel: "シークレット値", copySecret: "値をコピー",
    footer: "ブラウザー内暗号化 · アナリティクスなし · 外部アセットなし", sourceLink: "ソースコード",
    copied: "コピーしました。", copyFailed: "コピーできません。テキストを選択して手動でコピーしてください。",
    keyLocked: "このブラウザーで使用できる秘密鍵がありません。",
    rotating: "新しい鍵を生成しています…",
    restored: "このブラウザーの公開鍵に戻しました。", noSecret: "シークレット値を入力してください。",
    noPublicKey: "有効な公開鍵を入力してください。", tooLong: "値が大きすぎます（最大64 KiB）。",
    encryptFailed: "暗号化できません。公開鍵を確認して再試行してください。",
    linkReady: "暗号化リンクを作成しました。URLには暗号文が含まれるため慎重に扱ってください。",
    decryptNoKey: "このブラウザーに秘密鍵がありません。ここでは復号できません。",
    decryptFailed: "リンクが無効、破損、または別の鍵向けです。",
    decryptReady: "このブラウザー内だけで復号しました。", dbFailed: "安全なブラウザー保存領域を利用できません。IndexedDBが有効な最新ブラウザーをお使いください。",
    copyUnavailable: "クリップボードを利用できません。テキストを選択して手動でコピーしてください。",
    themeToDark: "ダークモードに切り替え", themeToLight: "ライトモードに切り替え"
  },
  zh: {
    languageLabel: "语言",
    copyKey: "复制公钥",
    rotateKey: "生成新密钥", downloadPublicKey: "下载公钥", downloadPrivateKey: "下载私钥",
    workflowLabel: ".github/workflows/secret.yml", workflowInstruction: "将此文件添加到目标仓库的 .github/workflows/secret.yml，然后在 GitHub Actions 中运行。", copyWorkflow: "复制工作流", copyWorkflowPath: "复制工作流文件路径", copySteps: "复制步骤",
    heroEyebrow: "浏览器内的 Secret 查看工具",
    heroTitle: "在浏览器中私密查看工作流传入的 Secret",
    heroDescription: "为工作流传入的值创建加密链接，并仅在保存匹配私钥的浏览器中解密。",
    heroNoteTitle: "私钥保存在此浏览器中",
    heroNoteDescription: "请下载备份。GitHub Pages 项目共享同一来源，请仅在可信的浏览器配置文件中使用此网站。",
    stepOneTitle: "添加工作流", stepOneDescription: "将 YAML 复制到仓库。",
    stepTwoTitle: "运行 Action", stepTwoDescription: "从 Actions 页面启动。",
    stepThreeTitle: "打开链接", stepThreeDescription: "在此浏览器中解密。",
    stepsLabel: "如何使用此工具",
    workflowStep: "步骤 1 · 添加到仓库",
    workflowHeading: "将此工作流复制到仓库",
    keyPreparing: "正在准备浏览器密钥…",
    keySavedHere: "私钥已保存在此浏览器",
    workflowLoading: "正在准备工作流…",
    allSecretsWarning: "示例会传递此任务可用的所有 Secret，包括 GITHUB_TOKEN。请修改为只传递需要查看的值。",
    keyManagementHeading: "私钥备份",
    keyManagementDescription: "解密链接需要此私钥。请下载并保存在安全位置。",
    keyGenerated: "新密钥已生成并保存。",
    legacyKey: "此浏览器保存的是旧版口令保护密钥。请生成新密钥继续；旧链接仍需要旧口令和密钥。",
    invalidKey: "保存的密钥无效。请生成新密钥继续。",
    downloadError: "无法下载密钥，请在安全的浏览器环境中重试。",
    publicDownloaded: "公钥已下载。", privateDownloaded: "私钥已下载，请妥善保管。",
    decryptedLabel: "Secret 值", copySecret: "复制值",
    footer: "客户端加密 · 无分析跟踪 · 无外部资源", sourceLink: "源代码",
    copied: "已复制。", copyFailed: "复制失败，请选择文本并手动复制。",
    keyLocked: "此浏览器中没有可用的私钥。",
    rotating: "正在生成新密钥…",
    restored: "已恢复此浏览器的公钥。", noSecret: "请先输入 secret 值。",
    noPublicKey: "请输入有效的公钥。", tooLong: "值过大（最大 64 KiB）。",
    encryptFailed: "无法加密此值，请检查公钥后重试。",
    linkReady: "加密链接已就绪。请妥善保管；URL 中包含密文。",
    decryptNoKey: "此浏览器没有已保存的私钥，无法在此解密。",
    decryptFailed: "链接无效、损坏或使用了不同的密钥。",
    decryptReady: "仅在此浏览器中解密。", dbFailed: "安全浏览器存储不可用。请使用启用了 IndexedDB 的较新浏览器。",
    copyUnavailable: "剪贴板不可用，请选择文本并手动复制。",
    themeToDark: "切换到深色模式", themeToLight: "切换到浅色模式"
  },
  ko: {
    languageLabel: "언어",
    copyKey: "공개 키 복사",
    rotateKey: "새 키 생성", downloadPublicKey: "공개 키 다운로드", downloadPrivateKey: "개인 키 다운로드",
    workflowLabel: ".github/workflows/secret.yml", workflowInstruction: "이 파일을 대상 저장소의 .github/workflows/secret.yml에 추가한 다음 GitHub Actions에서 실행하세요.", copyWorkflow: "워크플로 복사", copyWorkflowPath: "워크플로 파일 경로 복사", copySteps: "단계 복사",
    heroEyebrow: "브라우저 기반 시크릿 확인",
    heroTitle: "워크플로에서 전달한 시크릿을 안전하게 확인하세요",
    heroDescription: "워크플로에서 전달한 값의 암호화 링크를 만들고, 해당 개인 키가 저장된 브라우저에서만 복호화합니다.",
    heroNoteTitle: "개인 키는 이 브라우저에 저장됩니다",
    heroNoteDescription: "백업을 다운로드하세요. GitHub Pages 프로젝트는 오리진을 공유하므로 신뢰할 수 있는 브라우저 프로필에서만 사용하세요.",
    stepOneTitle: "워크플로 추가", stepOneDescription: "YAML을 저장소에 복사합니다.",
    stepTwoTitle: "Action 실행", stepTwoDescription: "Actions 탭에서 실행합니다.",
    stepThreeTitle: "링크 열기", stepThreeDescription: "이 브라우저에서 복호화합니다.",
    stepsLabel: "사용 방법",
    workflowStep: "1단계 · 저장소에 추가",
    workflowHeading: "이 워크플로를 저장소에 복사하세요",
    keyPreparing: "브라우저 키 준비 중…",
    keySavedHere: "개인 키가 이 브라우저에 저장됨",
    workflowLoading: "워크플로 준비 중…",
    allSecretsWarning: "예제는 GITHUB_TOKEN을 포함해 작업에서 사용할 수 있는 모든 시크릿을 전달합니다. 확인할 값만 전달하도록 수정하세요.",
    keyManagementHeading: "개인 키 백업",
    keyManagementDescription: "링크 복호화에 필요합니다. 다운로드하여 안전한 곳에 보관하세요.",
    keyGenerated: "새 키를 생성하고 저장했습니다.",
    legacyKey: "이 브라우저에 이전 암호 보호 버전의 키가 있습니다. 새 키를 생성해 계속하세요. 이전 링크에는 이전 암호와 키가 필요합니다.",
    invalidKey: "저장된 키가 올바르지 않습니다. 새 키를 생성해 주세요.",
    downloadError: "키를 다운로드할 수 없습니다. 안전한 브라우저 환경에서 다시 시도하세요.",
    publicDownloaded: "공개 키를 다운로드했습니다.", privateDownloaded: "개인 키를 다운로드했습니다. 안전하게 보관하세요.",
    decryptedLabel: "시크릿 값", copySecret: "값 복사",
    footer: "브라우저 내 암호화 · 분석 없음 · 외부 리소스 없음", sourceLink: "소스 코드",
    copied: "복사했습니다.", copyFailed: "복사하지 못했습니다. 텍스트를 선택해 직접 복사하세요.",
    keyLocked: "이 브라우저에서 사용할 수 있는 개인 키가 없습니다.",
    rotating: "새 키를 생성하는 중…",
    restored: "이 브라우저의 공개 키를 복원했습니다.", noSecret: "시크릿 값을 입력하세요.",
    noPublicKey: "유효한 공개 키를 입력하세요.", tooLong: "값이 너무 큽니다(최대 64KiB).",
    encryptFailed: "암호화할 수 없습니다. 공개 키를 확인하고 다시 시도하세요.",
    linkReady: "암호화 링크가 준비되었습니다. URL에 암호문이 포함되므로 안전하게 공유하세요.",
    decryptNoKey: "이 브라우저에 저장된 개인 키가 없습니다. 여기서 복호화할 수 없습니다.",
    decryptFailed: "링크가 잘못되었거나 손상되었거나 다른 키로 암호화되었습니다.",
    decryptReady: "이 브라우저에서만 복호화했습니다.", dbFailed: "안전한 브라우저 저장소를 사용할 수 없습니다. IndexedDB가 활성화된 최신 브라우저를 사용하세요.",
    copyUnavailable: "클립보드를 사용할 수 없습니다. 텍스트를 선택해 직접 복사하세요.",
    themeToDark: "다크 모드로 전환", themeToLight: "라이트 모드로 전환"
  },
  vi: {
    languageLabel: "Ngôn ngữ",
    copyKey: "Sao chép khóa công khai",
    rotateKey: "Tạo khóa mới", downloadPublicKey: "Tải khóa công khai", downloadPrivateKey: "Tải khóa riêng",
    workflowLabel: ".github/workflows/secret.yml", workflowInstruction: "Thêm tệp này vào kho lưu trữ đích tại .github/workflows/secret.yml, sau đó chạy từ GitHub Actions.", copyWorkflow: "Sao chép workflow", copyWorkflowPath: "Sao chép đường dẫn tệp workflow", copySteps: "Sao chép các bước",
    heroEyebrow: "Xem secret ngay trong trình duyệt",
    heroTitle: "Xem riêng tư secret được truyền từ workflow",
    heroDescription: "Tạo liên kết mã hóa từ giá trị workflow truyền vào và chỉ giải mã trong trình duyệt lưu khóa riêng tương ứng.",
    heroNoteTitle: "Khóa riêng được lưu trong trình duyệt này",
    heroNoteDescription: "Hãy tải bản sao lưu. Các dự án GitHub Pages dùng chung origin, vì vậy chỉ sử dụng trang này trong hồ sơ trình duyệt đáng tin cậy.",
    stepOneTitle: "Thêm workflow", stepOneDescription: "Sao chép YAML vào kho lưu trữ.",
    stepTwoTitle: "Chạy Action", stepTwoDescription: "Khởi chạy từ tab Actions.",
    stepThreeTitle: "Mở liên kết", stepThreeDescription: "Giải mã trong trình duyệt này.",
    stepsLabel: "Cách sử dụng công cụ",
    workflowStep: "BƯỚC 1 · THÊM VÀO KHO LƯU TRỮ",
    workflowHeading: "Sao chép workflow này vào kho lưu trữ",
    keyPreparing: "Đang chuẩn bị khóa trình duyệt…",
    keySavedHere: "Khóa riêng đã lưu trong trình duyệt này",
    workflowLoading: "Đang chuẩn bị workflow…",
    allSecretsWarning: "Ví dụ truyền tất cả secret khả dụng cho job, bao gồm GITHUB_TOKEN. Hãy chỉnh sửa để chỉ truyền các giá trị bạn cần xem.",
    keyManagementHeading: "Sao lưu khóa riêng",
    keyManagementDescription: "Cần khóa này để giải mã liên kết. Hãy tải xuống và lưu ở nơi an toàn.",
    keyGenerated: "Đã tạo và lưu khóa mới.",
    legacyKey: "Trình duyệt có khóa từ phiên bản cũ được bảo vệ bằng cụm mật khẩu. Hãy tạo khóa mới để tiếp tục; liên kết cũ vẫn cần khóa và cụm mật khẩu trước đó.",
    invalidKey: "Khóa đã lưu không hợp lệ. Hãy tạo khóa mới để tiếp tục.",
    downloadError: "Không thể tải khóa. Hãy thử lại trong trình duyệt bảo mật.",
    publicDownloaded: "Đã tải khóa công khai.", privateDownloaded: "Đã tải khóa riêng. Hãy giữ an toàn.",
    decryptedLabel: "Giá trị secret", copySecret: "Sao chép giá trị",
    footer: "Mã hóa phía trình duyệt · Không phân tích · Không tài nguyên bên ngoài", sourceLink: "Mã nguồn",
    copied: "Đã sao chép.", copyFailed: "Sao chép thất bại. Hãy chọn và sao chép văn bản thủ công.",
    keyLocked: "Không có khóa riêng khả dụng trong trình duyệt này.",
    rotating: "Đang tạo khóa mới…",
    restored: "Đã khôi phục khóa công khai của trình duyệt này.", noSecret: "Trước tiên hãy nhập giá trị secret.",
    noPublicKey: "Hãy nhập khóa công khai hợp lệ.", tooLong: "Giá trị quá lớn (tối đa 64 KiB).",
    encryptFailed: "Không thể mã hóa giá trị này. Hãy kiểm tra khóa công khai và thử lại.",
    linkReady: "Liên kết mã hóa đã sẵn sàng. Hãy giữ riêng tư; URL chứa bản mã.",
    decryptNoKey: "Trình duyệt này không có khóa riêng đã lưu. Không thể giải mã tại đây.",
    decryptFailed: "Liên kết không hợp lệ, bị hỏng hoặc được mã hóa bằng khóa khác.",
    decryptReady: "Chỉ giải mã trong trình duyệt này.", dbFailed: "Không có bộ nhớ trình duyệt an toàn. Hãy dùng trình duyệt mới có bật IndexedDB.",
    copyUnavailable: "Không thể dùng clipboard. Hãy chọn và sao chép văn bản thủ công.",
    themeToDark: "Chuyển sang giao diện tối", themeToLight: "Chuyển sang giao diện sáng"
  }
};

const MAX_ENVELOPE_LENGTH = 180000;
const MAX_SECRET_BYTES = 65536;
let currentLanguage = "en";
let savedPublicKey = "";
let database;
let privateKey;
let privateKeys = [];
let toastTimeout;

const elements = {
  languageMenu: document.querySelector("#language-menu"),
  languageToggle: document.querySelector("#language-toggle"),
  languageFlag: document.querySelector("#language-flag"),
  languageName: document.querySelector("#language-name"),
  workflowPath: document.querySelector("#workflow-file-label"),
  workflowYaml: document.querySelector("#workflow-yaml"),
  workflowPanel: document.querySelector("#workflow-panel"),
  keyStateLabel: document.querySelector("#key-state-label"),
  workflowStatus: document.querySelector("#workflow-status"),
  keyStatus: document.querySelector("#key-status"),
  appStatus: document.querySelector("#app-status"),
  decryptedCard: document.querySelector("#decrypted-card"),
  decryptedValueField: document.querySelector("#decrypted-value-field"),
  decryptedValue: document.querySelector("#decrypted-value"),
  secretEntries: document.querySelector("#secret-entries"),
  themeToggle: document.querySelector("#theme-toggle"),
  themeIcon: document.querySelector("#theme-icon"),
  toast: document.querySelector("#toast")
};

const languageOptions = {
  ja: { name: "日本語", flag: "jp" },
  en: { name: "English", flag: "us" },
  zh: { name: "中文", flag: "cn" },
  ko: { name: "한국어", flag: "kr" },
  vi: { name: "Tiếng Việt", flag: "vn" }
};

function message(key) {
  return translations[currentLanguage][key] || translations.en[key];
}

function setStatus(_element, text, isError = false) {
  clearTimeout(toastTimeout);
  if (!text) {
    elements.toast.hidden = true;
    elements.toast.textContent = "";
    elements.toast.classList.remove("error");
    return;
  }
  elements.toast.textContent = text;
  elements.toast.classList.toggle("error", isError);
  elements.toast.setAttribute("role", isError ? "alert" : "status");
  elements.toast.setAttribute("aria-live", isError ? "assertive" : "polite");
  elements.toast.hidden = false;
  toastTimeout = setTimeout(() => {
    elements.toast.hidden = true;
  }, 3500);
}

function applyLanguage(language) {
  currentLanguage = Object.hasOwn(translations, language) ? language : "en";
  document.documentElement.lang = currentLanguage;
  document.querySelectorAll("[data-i18n]").forEach((element) => {
    const text = message(element.dataset.i18n);
    if (element.id === "page-title") element.innerHTML = text;
    else element.textContent = text;
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
    element.placeholder = message(element.dataset.i18nPlaceholder);
  });
  document.querySelectorAll("[data-i18n-aria-label]").forEach((element) => {
    const label = message(element.dataset.i18nAriaLabel);
    element.setAttribute("aria-label", label);
    element.setAttribute("title", label);
  });
  const selectedLanguage = languageOptions[currentLanguage];
  elements.languageName.textContent = selectedLanguage.name;
  elements.languageFlag.src = `./flags/${selectedLanguage.flag}.svg`;
  elements.languageToggle.setAttribute("aria-label", message("languageLabel"));
  document.querySelectorAll(".language-option").forEach((option) => {
    option.setAttribute("aria-pressed", String(option.dataset.language === currentLanguage));
  });
  if (!elements.workflowPanel.hidden) {
    const keyState = elements.workflowPanel.getAttribute("aria-busy") === "true" ? "keyPreparing" : "keySavedHere";
    elements.keyStateLabel.textContent = message(keyState);
  }
}

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("actions-secret-viewer", 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains("keys")) request.result.createObjectStore("keys");
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("IndexedDB open failed"));
    request.onblocked = () => reject(new Error("IndexedDB upgrade blocked"));
  });
}

function readKey() {
  return new Promise((resolve, reject) => {
    const request = database.transaction("keys", "readonly").objectStore("keys").get("active");
    request.onsuccess = () => resolve(request.result || null);
    request.onerror = () => reject(request.error || new Error("Key read failed"));
  });
}

function readKeyHistory() {
  return new Promise((resolve, reject) => {
    const request = database.transaction("keys", "readonly").objectStore("keys").get("history");
    request.onsuccess = () => resolve(Array.isArray(request.result) ? request.result : []);
    request.onerror = () => reject(request.error || new Error("Key history read failed"));
  });
}

function isValidKeyRecord(keyRecord) {
  return keyRecord?.version === 2 && keyRecord.privateKey?.type === "private" &&
    keyRecord.privateKey.extractable === true &&
    keyRecord.privateKey.algorithm?.name === "ECDH" && keyRecord.privateKey.algorithm.namedCurve === "P-256" &&
    typeof keyRecord.publicKey === "string" && /^[A-Za-z0-9_-]{120,128}$/u.test(keyRecord.publicKey);
}

function getPrivateKeys(activeRecord, history) {
  const records = [activeRecord, ...(Array.isArray(history) ? history : [])];
  const seen = new Set();
  return records.filter((record) => {
    if (!isValidKeyRecord(record) || seen.has(record.publicKey)) return false;
    seen.add(record.publicKey);
    return true;
  }).map((record) => record.privateKey);
}

function writeKey(keyRecord, preservePrevious = false) {
  return new Promise((resolve, reject) => {
    const transaction = database.transaction("keys", "readwrite");
    const store = transaction.objectStore("keys");
    const activeRequest = store.get("active");
    const historyRequest = store.get("history");
    let activeLoaded = false;
    let historyLoaded = false;
    let wroteRecords = false;

    const saveRecords = () => {
      if (!activeLoaded || !historyLoaded || wroteRecords) return;
      wroteRecords = true;
      const history = Array.isArray(historyRequest.result) ? historyRequest.result : [];
      if (preservePrevious && isValidKeyRecord(activeRequest.result)) history.unshift(activeRequest.result);
      const seen = new Set([keyRecord.publicKey]);
      const uniqueHistory = history.filter((record) => {
        if (!isValidKeyRecord(record) || seen.has(record.publicKey)) return false;
        seen.add(record.publicKey);
        return true;
      });
      store.put(keyRecord, "active");
      store.put(uniqueHistory, "history");
    };

    activeRequest.onsuccess = () => {
      activeLoaded = true;
      saveRecords();
    };
    historyRequest.onsuccess = () => {
      historyLoaded = true;
      saveRecords();
    };
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error || new Error("Key save failed"));
    transaction.onabort = () => reject(transaction.error || new Error("Key save aborted"));
  });
}

async function generateKey(preservePrevious = false) {
  const pair = await crypto.subtle.generateKey({
    name: "ECDH",
    namedCurve: "P-256"
  }, true, ["deriveBits"]);
  const publicDer = await crypto.subtle.exportKey("spki", pair.publicKey);
  const keyRecord = {
    version: 2,
    privateKey: pair.privateKey,
    publicKey: toBase64Url(new Uint8Array(publicDer))
  };
  await writeKey(keyRecord, preservePrevious);
  return keyRecord;
}

function toBase64Url(bytes) {
  let binary = "";
  for (let offset = 0; offset < bytes.length; offset += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
  }
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/u, "");
}

function toPem(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  const encoded = btoa(binary).match(/.{1,64}/gu).join("\n");
  return `-----BEGIN PRIVATE KEY-----\n${encoded}\n-----END PRIVATE KEY-----\n`;
}

function downloadFile(contents, mimeType, filename) {
  const objectUrl = URL.createObjectURL(new Blob([contents], { type: mimeType }));
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}

function createActionStep(publicKey, indent) {
  return [
    `${indent}uses: GitHub30/gha-secret@v1`,
    `${indent}with:`,
    `${indent}  secret: \${{ toJSON(secrets) }}`,
    `${indent}  public_key: ${publicKey}`
  ].join("\n");
}

function createCopyableStep(publicKey) {
  const indent = "      ";
  const [usesLine, ...inputLines] = createActionStep(publicKey, `${indent}  `).split("\n");
  return `${indent}- ${usesLine.trimStart()}\n${inputLines.join("\n")}`;
}

function createWorkflow(publicKey) {
  return [
    "on:",
    "  workflow_dispatch:",
    "",
    "jobs:",
    "  encrypt:",
    "    runs-on: ubuntu-slim",
    "    environment:",
    "      name: secret-viewer",
    "      url: ${{ steps.secret_link.outputs.url }}",
    "    steps:",
    "      - id: secret_link",
    createActionStep(publicKey, "        ")
  ].join("\n");
}

function fitWorkflowTextarea() {
  const textarea = elements.workflowYaml;
  textarea.style.height = "auto";
  const styles = getComputedStyle(textarea);
  const borderHeight = Number.parseFloat(styles.borderTopWidth) + Number.parseFloat(styles.borderBottomWidth);
  textarea.style.height = `${textarea.scrollHeight + borderHeight}px`;
}

function fromBase64Url(value) {
  if (typeof value !== "string" || !/^[A-Za-z0-9_-]+$/u.test(value)) throw new Error("Invalid base64url");
  const normalized = value.replaceAll("-", "+").replaceAll("_", "/");
  const binary = atob(normalized + "=".repeat((4 - normalized.length % 4) % 4));
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

async function decryptValue(encodedEnvelope, privateKey) {
  if (encodedEnvelope.length > MAX_ENVELOPE_LENGTH) throw new Error("Envelope too large");
  const envelope = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(fromBase64Url(encodedEnvelope)));
  if (!envelope || envelope.v !== 1 || typeof envelope.e !== "string" || typeof envelope.s !== "string" || typeof envelope.i !== "string" || typeof envelope.c !== "string") {
    throw new Error("Invalid envelope");
  }
  const ephemeralPublicKeyDer = fromBase64Url(envelope.e);
  const salt = fromBase64Url(envelope.s);
  const iv = fromBase64Url(envelope.i);
  const ciphertext = fromBase64Url(envelope.c);
  if (ephemeralPublicKeyDer.byteLength !== 91 || salt.byteLength !== 16 || iv.byteLength !== 12 || ciphertext.byteLength < 16 || ciphertext.byteLength > MAX_SECRET_BYTES + 16) {
    throw new Error("Invalid envelope size");
  }
  const ephemeralPublicKey = await crypto.subtle.importKey("spki", ephemeralPublicKeyDer, {
    name: "ECDH",
    namedCurve: "P-256"
  }, false, []);
  const sharedSecret = new Uint8Array(await crypto.subtle.deriveBits(
    { name: "ECDH", public: ephemeralPublicKey },
    privateKey,
    256
  ));
  const hkdfKey = await crypto.subtle.importKey("raw", sharedSecret, "HKDF", false, ["deriveKey"]);
  sharedSecret.fill(0);
  const aesKey = await crypto.subtle.deriveKey({
    name: "HKDF",
    hash: "SHA-256",
    salt,
    info: new TextEncoder().encode("actions-secret-viewer/v1")
  }, hkdfKey, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
  const plaintext = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, aesKey, ciphertext);
  return new TextDecoder("utf-8", { fatal: true }).decode(plaintext);
}

async function copyText(value, statusElement) {
  try {
    if (!navigator.clipboard || !window.isSecureContext) throw new Error("Clipboard API unavailable");
    await navigator.clipboard.writeText(value);
    setStatus(statusElement, message("copied"));
  } catch {
    setStatus(statusElement, message("copyFailed"), true);
  }
}

function updateThemeIcon(theme) {
  elements.themeIcon.textContent = theme === "dark" ? "☼" : "◐";
  elements.themeToggle.setAttribute("aria-label", message(theme === "dark" ? "themeToLight" : "themeToDark"));
  elements.themeToggle.title = elements.themeToggle.getAttribute("aria-label");
}

function initializeTheme() {
  let savedTheme;
  try {
    savedTheme = localStorage.getItem("secret-viewer-theme");
  } catch {
    savedTheme = null;
  }
  if (savedTheme === "light" || savedTheme === "dark") document.documentElement.dataset.theme = savedTheme;
  updateThemeIcon(savedTheme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
}

function createCopyIcon() {
  const namespace = "http://www.w3.org/2000/svg";
  const icon = document.createElementNS(namespace, "svg");
  icon.setAttribute("viewBox", "0 0 24 24");
  icon.setAttribute("aria-hidden", "true");
  icon.setAttribute("focusable", "false");
  const rect = document.createElementNS(namespace, "rect");
  rect.setAttribute("x", "8");
  rect.setAttribute("y", "8");
  rect.setAttribute("width", "12");
  rect.setAttribute("height", "12");
  rect.setAttribute("rx", "2");
  const path = document.createElementNS(namespace, "path");
  path.setAttribute("d", "M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3");
  icon.append(rect, path);
  return icon;
}

function createSecretEntryCopyButton(value, name) {
  const button = document.createElement("button");
  const label = `${message("copySecret")}: ${name}`;
  button.type = "button";
  button.className = "icon-button secret-entry-copy";
  button.setAttribute("aria-label", label);
  button.title = label;
  button.append(createCopyIcon());
  button.addEventListener("click", () => copyText(value, elements.appStatus));
  return button;
}

function clearDecryptedValue() {
  elements.decryptedValue.value = "";
  elements.decryptedValueField.hidden = false;
  elements.secretEntries.replaceChildren();
  elements.secretEntries.hidden = true;
}

function renderDecryptedValue(plaintext) {
  let parsed;
  try {
    parsed = JSON.parse(plaintext);
  } catch {
    parsed = null;
  }
  const entries = parsed && typeof parsed === "object" && !Array.isArray(parsed)
    ? Object.entries(parsed)
    : [];
  if (entries.length === 0) {
    elements.decryptedValueField.hidden = false;
    elements.secretEntries.hidden = true;
    elements.decryptedValue.value = plaintext;
    return;
  }

  elements.decryptedValueField.hidden = true;
  elements.secretEntries.replaceChildren();
  elements.secretEntries.hidden = false;
  for (const [name, value] of entries) {
    const valueText = typeof value === "string" ? value : JSON.stringify(value);
    const row = document.createElement("div");
    const key = document.createElement("div");
    const field = document.createElement("div");
    const valueElement = document.createElement("span");
    row.className = "secret-entry";
    key.className = "secret-entry-name";
    field.className = "secret-entry-value-field";
    valueElement.className = "secret-entry-value";
    key.textContent = name;
    valueElement.textContent = valueText;
    field.append(valueElement, createSecretEntryCopyButton(valueText, name));
    row.append(key, field);
    elements.secretEntries.append(row);
  }
}

async function openEncryptedLink(envelope) {
  clearDecryptedValue();
  elements.decryptedCard.hidden = false;
  if (privateKeys.length === 0) {
    elements.decryptedCard.hidden = true;
    setStatus(elements.appStatus, message("keyLocked"), true);
    return;
  }
  for (const candidateKey of privateKeys) {
    let plaintext;
    try {
      plaintext = await decryptValue(envelope, candidateKey);
    } catch {
      // Try the next saved key; links remain tied to the key that encrypted them.
      continue;
    }
    renderDecryptedValue(plaintext);
    setStatus(elements.appStatus, message("decryptReady"));
    return;
  }
  elements.decryptedCard.hidden = true;
  setStatus(elements.appStatus, message("decryptFailed"), true);
}

document.querySelectorAll(".language-option").forEach((option) => {
  option.addEventListener("click", () => {
    applyLanguage(option.dataset.language);
    elements.languageMenu.open = false;
  });
});
window.addEventListener("resize", fitWorkflowTextarea);
elements.themeToggle.addEventListener("click", () => {
  const current = document.documentElement.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  const next = current === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem("secret-viewer-theme", next);
  } catch {
    // Theme selection still applies for this page load if storage is unavailable.
  }
  updateThemeIcon(next);
});
document.querySelector("#copy-key").addEventListener("click", () => copyText(savedPublicKey, elements.keyStatus));
document.querySelector("#download-public-key").addEventListener("click", () => {
  try {
    downloadFile(`${savedPublicKey}\n`, "text/plain", "actions-secret-viewer-public-key.txt");
    setStatus(elements.keyStatus, message("publicDownloaded"));
  } catch {
    setStatus(elements.keyStatus, message("downloadError"), true);
  }
});
document.querySelector("#download-private-key").addEventListener("click", async () => {
  try {
    const privateDer = new Uint8Array(await crypto.subtle.exportKey("pkcs8", privateKey));
    const privatePem = toPem(privateDer);
    privateDer.fill(0);
    downloadFile(privatePem, "application/x-pem-file", "actions-secret-viewer-private-key.pem");
    setStatus(elements.keyStatus, message("privateDownloaded"));
  } catch {
    setStatus(elements.keyStatus, message("downloadError"), true);
  }
});
document.querySelector("#rotate-key").addEventListener("click", async () => {
  try {
    setStatus(elements.keyStatus, message("rotating"));
    const keyRecord = await generateKey(true);
    privateKey = keyRecord.privateKey;
    privateKeys = [privateKey, ...privateKeys.filter((key) => key !== privateKey)];
    savedPublicKey = keyRecord.publicKey;
    elements.workflowYaml.value = createWorkflow(savedPublicKey);
    elements.workflowPanel.hidden = false;
    elements.workflowPanel.removeAttribute("aria-busy");
    elements.keyStateLabel.textContent = message("keySavedHere");
    fitWorkflowTextarea();
    document.querySelector("#copy-workflow").disabled = false;
    document.querySelector("#copy-steps").disabled = false;
    document.querySelector("#copy-key").disabled = false;
    document.querySelector("#download-public-key").disabled = false;
    document.querySelector("#download-private-key").disabled = false;
    document.querySelector("#rotate-key").disabled = false;
    clearDecryptedValue();
    elements.decryptedCard.hidden = true;
    setStatus(elements.appStatus, "");
    setStatus(elements.keyStatus, message("keyGenerated"));
  } catch {
    setStatus(elements.keyStatus, message("dbFailed"), true);
  }
});
document.querySelector("#copy-workflow").addEventListener("click", () => copyText(elements.workflowYaml.value, elements.workflowStatus));
document.querySelector("#copy-workflow-path").addEventListener("click", () => copyText(elements.workflowPath.textContent, elements.workflowStatus));
document.querySelector("#copy-steps").addEventListener("click", () => copyText(createCopyableStep(savedPublicKey), elements.workflowStatus));
document.querySelector("#copy-secret").addEventListener("click", () => copyText(elements.decryptedValue.value, elements.appStatus));

const browserLanguage = navigator.language?.toLowerCase() || "en";
const detectedLanguage = ["ja", "zh", "ko", "vi"].find((language) => browserLanguage.startsWith(language));
applyLanguage(detectedLanguage || "en");
initializeTheme();

(async () => {
  const incomingEnvelope = new URLSearchParams(window.location.search).get("encrypted");
  if (!window.isSecureContext || !window.crypto?.subtle || !window.indexedDB) {
    elements.workflowPanel.hidden = true;
    setStatus(elements.appStatus, message("dbFailed"), true);
    return;
  }
  try {
    database = await openDatabase();
    let keyRecord = await readKey();
    if (!keyRecord) {
      keyRecord = await generateKey();
    }
    privateKeys = getPrivateKeys(keyRecord, await readKeyHistory());
    if (isValidKeyRecord(keyRecord)) {
      privateKey = keyRecord.privateKey;
      savedPublicKey = keyRecord.publicKey;
      elements.workflowYaml.value = createWorkflow(savedPublicKey);
      elements.workflowPanel.hidden = false;
      elements.workflowPanel.removeAttribute("aria-busy");
      elements.keyStateLabel.textContent = message("keySavedHere");
      fitWorkflowTextarea();
      document.querySelector("#copy-workflow").disabled = false;
      document.querySelector("#copy-steps").disabled = false;
      document.querySelector("#copy-key").disabled = false;
      document.querySelector("#download-public-key").disabled = false;
      document.querySelector("#download-private-key").disabled = false;
      document.querySelector("#rotate-key").disabled = false;
    } else {
      privateKey = null;
      savedPublicKey = "";
      elements.workflowPanel.hidden = true;
      document.querySelector("#copy-key").disabled = true;
      document.querySelector("#download-public-key").disabled = true;
      document.querySelector("#download-private-key").disabled = true;
      setStatus(elements.keyStatus, keyRecord.version === 1 ? message("legacyKey") : message("invalidKey"), true);
    }
    if (incomingEnvelope !== null) await openEncryptedLink(incomingEnvelope);
  } catch {
    elements.workflowPanel.hidden = true;
    setStatus(elements.appStatus, message("dbFailed"), true);
  }
})();
