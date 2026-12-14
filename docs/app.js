import * as pdfjsLib from 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.8.69/build/pdf.min.mjs';

pdfjsLib.GlobalWorkerOptions.workerSrc =
  'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.8.69/build/pdf.worker.min.mjs';

const STRINGS = {
  ko: {
    privacyBadge: '100% 로컬 처리',
    heroTitle: '카톡으로 받은 PDF, 서버 업로드 없이 사진첩으로.',
    heroSubtitle:
      '빠르게 꺼내 보고 싶은 PDF를 외부 변환 사이트에 올릴 필요 없어요. 기기 안에서 바로 이미지로 바꾸고, 공유 버튼 한 번으로 사진 앱에 저장하세요.',
    formatLabel: '포맷',
    resolutionLabel: '해상도',
    resStandard: '표준 (1536px)',
    resHigh: '고화질 (2048px)',
    resUltra: '초고화질 (3072px)',
    dropTitle: 'PDF 파일을 선택하거나 여기에 놓으세요',
    dropHint: '파일은 절대 외부 서버로 전송되지 않습니다',
    selectButton: 'PDF 선택',
    cancel: '취소',
    deselectAll: '전체 해제',
    selectAll: '전체 선택',
    pickAnother: '다른 PDF',
    savePhotos: '사진 앱에 저장',
    downloadZip: 'ZIP으로 모두 저장',
    iosShareTip:
      '💡 아이폰에서는 ‘사진 앱에 저장’을 누른 뒤 공유 시트에서 ‘이미지 저장’을 선택하면 사진 보관함에 바로 저장됩니다.',
    pwaTipTitle: '브라우저에서도 앱처럼 바로 실행',
    pwaTipBody:
      'Safari 공유 → ‘홈 화면에 추가’를 해두면 설치 없이 언제든 로컬 변환기로 쓸 수 있어요.',
    iosNativeTitle: 'iPhone에서는 공유 버튼 딸깍으로 끝',
    iosNativeBody:
      '카톡·파일 앱에서 PDF 열기 → 공유 버튼 → 목록에서 ‘사진에 추가’만 누르면 서버 업로드 없이 사진첩에 바로 들어갑니다. (오픈소스 iOS 확장 포함)',
    supportLink: '후원 / iOS 소스팩',
    opening: 'PDF 여는 중…',
    rendering: (cur, total) => `${cur} / ${total} 페이지 변환 중…`,
    doneTitle: (total) => `사진 ${total}장 준비 완료`,
    selectedCount: (sel, total) => `${sel} / ${total}장 선택됨`,
    pageLabel: (n) => `${n}페이지`,
    saveOne: '저장',
    packingZip: 'ZIP 파일 만드는 중…',
    sharing: '공유 시트 여는 중…',
    errNotPdf: 'PDF 파일만 선택할 수 있어요.',
    errPassword: '암호로 잠긴 PDF예요. 잠금을 해제한 파일을 선택해 주세요.',
    errInvalid: '유효한 페이지가 있는 PDF 파일을 선택해 주세요.',
    errGeneric: 'PDF를 이미지로 변환하는 중 오류가 발생했어요.',
    errShareFallback: '이 브라우저에서는 일괄 공유가 제한되어 ZIP 다운로드를 이용해주세요.',
  },
  en: {
    privacyBadge: '100% On-Device',
    heroTitle: 'Turn chat PDFs into Photos — without uploading to any server.',
    heroSubtitle:
      'Built for the moment someone sends you a PDF in chat and you just want it in your camera roll. Convert locally in your browser or tap once from the iOS Share Sheet.',
    formatLabel: 'Format',
    resolutionLabel: 'Resolution',
    resStandard: 'Standard (1536px)',
    resHigh: 'High (2048px)',
    resUltra: 'Ultra (3072px)',
    dropTitle: 'Drop a PDF here or tap to browse',
    dropHint: 'Files never leave your device',
    selectButton: 'Choose PDF',
    cancel: 'Cancel',
    deselectAll: 'Clear all',
    selectAll: 'Select all',
    pickAnother: 'Another PDF',
    savePhotos: 'Save to Photos',
    downloadZip: 'Download ZIP',
    iosShareTip:
      '💡 On iPhone, tap “Save to Photos” and choose “Save Images” in the iOS Share Sheet to add them directly to your Photos library.',
    pwaTipTitle: 'Launch like an app from Home Screen',
    pwaTipBody:
      'In Safari, tap Share → “Add to Home Screen” to keep this zero-upload converter one tap away.',
    iosNativeTitle: '1-Tap iOS Share Sheet Extension',
    iosNativeBody:
      'Open a PDF from KakaoTalk, Messages, or Files → tap Share → pick “Add to Photos”. Open-source Swift/Xcode project included under MIT.',
    supportLink: 'Support / iOS Source',
    opening: 'Opening PDF…',
    rendering: (cur, total) => `Rendering page ${cur} of ${total}…`,
    doneTitle: (total) => `${total} ${total === 1 ? 'photo' : 'photos'} ready`,
    selectedCount: (sel, total) => `${sel} of ${total} selected`,
    pageLabel: (n) => `Page ${n}`,
    saveOne: 'Save',
    packingZip: 'Creating ZIP…',
    sharing: 'Opening Share Sheet…',
    errNotPdf: 'Please select a PDF file.',
    errPassword: 'This PDF is password-protected. Please unlock it and try again.',
    errInvalid: 'Please select a valid PDF with at least one page.',
    errGeneric: 'Something went wrong while converting this PDF.',
    errShareFallback: 'Direct multi-image share is unavailable in this browser. Try Download ZIP instead.',
  },
};

let lang = (navigator.language || 'ko').toLowerCase().startsWith('ko') ? 'ko' : 'en';
let renderedPages = []; // { pageNumber, blob, file, objectUrl, filename, selected }
let currentBaseName = 'sheetpix';
let activeJobId = 0;

const $ = (id) => document.getElementById(id);
const dropZone = $('dropZone');
const fileInput = $('fileInput');
const formatSelect = $('formatSelect');
const resolutionSelect = $('resolutionSelect');
const progressCard = $('progressCard');
const statusText = $('statusText');
const progressFill = $('progressFill');
const cancelBtn = $('cancelBtn');
const errorCard = $('errorCard');
const errorText = $('errorText');
const resultsSection = $('resultsSection');
const resultsTitle = $('resultsTitle');
const selectionCount = $('selectionCount');
const toggleAllBtn = $('toggleAllBtn');
const resetBtn = $('resetBtn');
const sharePhotosBtn = $('sharePhotosBtn');
const downloadZipBtn = $('downloadZipBtn');
const iosShareTip = $('iosShareTip');
const pagesGrid = $('pagesGrid');
const langToggle = $('langToggle');
const lightbox = $('lightbox');
const lightboxImg = $('lightboxImg');
const lightboxCaption = $('lightboxCaption');
const lightboxClose = $('lightboxClose');

function t(key, ...args) {
  const val = STRINGS[lang][key];
  return typeof val === 'function' ? val(...args) : val;
}

function applyLanguage() {
  document.documentElement.lang = lang;
  langToggle.textContent = lang === 'ko' ? 'EN' : '한국어';
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    if (STRINGS[lang][key]) {
      el.textContent = STRINGS[lang][key];
    }
  });
  updateResultsMeta();
}

function showError(msg) {
  errorText.textContent = msg;
  errorCard.classList.remove('hidden');
}

function hideError() {
  errorCard.classList.add('hidden');
}

function cleanupPages() {
  for (const page of renderedPages) {
    URL.revokeObjectURL(page.objectUrl);
  }
  renderedPages = [];
  pagesGrid.innerHTML = '';
}

function canShareFiles(sampleFiles) {
  if (!navigator.share || !navigator.canShare || !sampleFiles.length) return false;
  try {
    return navigator.canShare({ files: [sampleFiles[0]] });
  } catch {
    return false;
  }
}

function updateResultsMeta() {
  if (!renderedPages.length) return;
  const selected = renderedPages.filter((p) => p.selected);
  resultsTitle.textContent = t('doneTitle', renderedPages.length);
  selectionCount.textContent = t('selectedCount', selected.length, renderedPages.length);
  const allSelected = selected.length === renderedPages.length;
  toggleAllBtn.textContent = allSelected ? t('deselectAll') : t('selectAll');

  sharePhotosBtn.disabled = selected.length === 0;
  downloadZipBtn.disabled = selected.length === 0;

  pagesGrid.querySelectorAll('.page-card').forEach((card, idx) => {
    const page = renderedPages[idx];
    if (!page) return;
    card.classList.toggle('selected', page.selected);
    const label = card.querySelector('.page-num');
    if (label) label.textContent = t('pageLabel', page.pageNumber);
    const dl = card.querySelector('.page-dl-btn');
    if (dl) dl.textContent = t('saveOne');
  });
}

function appendPageCard(page) {
  const card = document.createElement('article');
  card.className = 'page-card selected';

  const thumbWrap = document.createElement('div');
  thumbWrap.className = 'page-thumb-wrap';

  const img = document.createElement('img');
  img.className = 'page-thumb';
  img.src = page.objectUrl;
  img.alt = t('pageLabel', page.pageNumber);
  img.loading = 'lazy';
  img.addEventListener('click', () => openLightbox(page));

  const checkBtn = document.createElement('button');
  checkBtn.type = 'button';
  checkBtn.className = 'page-check';
  checkBtn.textContent = '✓';
  checkBtn.setAttribute('aria-label', `Toggle page ${page.pageNumber}`);
  checkBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    page.selected = !page.selected;
    card.classList.toggle('selected', page.selected);
    checkBtn.textContent = page.selected ? '✓' : '';
    updateResultsMeta();
  });

  thumbWrap.appendChild(img);
  thumbWrap.appendChild(checkBtn);

  const footer = document.createElement('div');
  footer.className = 'page-footer';

  const numSpan = document.createElement('span');
  numSpan.className = 'page-num';
  numSpan.textContent = t('pageLabel', page.pageNumber);

  const dlBtn = document.createElement('button');
  dlBtn.type = 'button';
  dlBtn.className = 'page-dl-btn';
  dlBtn.textContent = t('saveOne');
  dlBtn.addEventListener('click', () => triggerDownload(page.objectUrl, page.filename));

  footer.appendChild(numSpan);
  footer.appendChild(dlBtn);

  card.appendChild(thumbWrap);
  card.appendChild(footer);
  pagesGrid.appendChild(card);
}

function triggerDownload(url, filename) {
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

function openLightbox(page) {
  lightboxImg.src = page.objectUrl;
  lightboxImg.alt = t('pageLabel', page.pageNumber);
  lightboxCaption.textContent = `${page.filename}`;
  lightbox.classList.remove('hidden');
}

function closeLightbox() {
  lightbox.classList.add('hidden');
  lightboxImg.src = '';
}

async function renderPdfFile(file) {
  hideError();
  if (!file || (!file.type.includes('pdf') && !file.name.toLowerCase().endsWith('.pdf'))) {
    showError(t('errNotPdf'));
    return;
  }

  const jobId = ++activeJobId;
  cleanupPages();
  resultsSection.classList.add('hidden');
  progressCard.classList.remove('hidden');
  statusText.textContent = t('opening');
  progressFill.style.width = '4%';

  currentBaseName =
    file.name.replace(/\.pdf$/i, '').replace(/[^\w가-힣\-]+/g, '_').slice(0, 48) || 'sheetpix';

  const mimeType = formatSelect.value;
  const ext = mimeType === 'image/jpeg' ? 'jpg' : 'png';
  const maxLongEdge = parseInt(resolutionSelect.value, 10) || 2048;

  try {
    const buffer = await file.arrayBuffer();
    if (jobId !== activeJobId) return;

    const loadingTask = pdfjsLib.getDocument({ data: buffer });
    const pdf = await loadingTask.promise;
    const totalPages = pdf.numPages;

    if (!totalPages || totalPages < 1) {
      throw new Error('INVALID_PDF');
    }

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { alpha: false });

    for (let i = 1; i <= totalPages; i++) {
      if (jobId !== activeJobId) {
        pdf.destroy();
        return;
      }

      statusText.textContent = t('rendering', i, totalPages);
      progressFill.style.width = `${Math.round(((i - 0.5) / totalPages) * 100)}%`;

      const page = await pdf.getPage(i);
      const baseViewport = page.getViewport({ scale: 1 });
      const longest = Math.max(baseViewport.width, baseViewport.height);
      // Match native PDFRenderer.swift scale rule (up to 3x, capped at maxLongEdge)
      const scale = Math.min(3, maxLongEdge / Math.max(1, longest));
      const viewport = page.getViewport({ scale });

      canvas.width = Math.max(1, Math.round(viewport.width));
      canvas.height = Math.max(1, Math.round(viewport.height));

      // Fill white background so transparent PDFs never export black
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      await page.render({ canvasContext: ctx, viewport }).promise;

      const blob = await new Promise((resolve, reject) => {
        canvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error('BLOB_FAILED'))),
          mimeType,
          mimeType === 'image/jpeg' ? 0.92 : undefined
        );
      });

      const pad = String(i).padStart(String(totalPages).length, '0');
      const filename = `${currentBaseName}-page-${pad}.${ext}`;
      const imageFile = new File([blob], filename, { type: mimeType });
      const objectUrl = URL.createObjectURL(blob);

      const entry = {
        pageNumber: i,
        blob,
        file: imageFile,
        objectUrl,
        filename,
        selected: true,
      };
      renderedPages.push(entry);
      appendPageCard(entry);

      page.cleanup();
      progressFill.style.width = `${Math.round((i / totalPages) * 100)}%`;
    }

    pdf.destroy();
    progressCard.classList.add('hidden');
    resultsSection.classList.remove('hidden');

    const shareSupported = canShareFiles(renderedPages.map((p) => p.file));
    sharePhotosBtn.classList.toggle('hidden', !shareSupported);
    iosShareTip.classList.toggle('hidden', !shareSupported);

    updateResultsMeta();
  } catch (err) {
    if (jobId !== activeJobId) return;
    progressCard.classList.add('hidden');
    if (err?.name === 'PasswordException') {
      showError(t('errPassword'));
    } else if (err?.message === 'INVALID_PDF' || err?.name === 'InvalidPDFException') {
      showError(t('errInvalid'));
    } else {
      console.error(err);
      showError(t('errGeneric'));
    }
  }
}

async function handleSharePhotos() {
  const files = renderedPages.filter((p) => p.selected).map((p) => p.file);
  if (!files.length) return;

  hideError();
  const labelSpan = sharePhotosBtn.querySelector('span');
  const prevLabel = labelSpan.textContent;
  sharePhotosBtn.disabled = true;
  labelSpan.textContent = t('sharing');

  try {
    if (navigator.canShare && navigator.canShare({ files })) {
      await navigator.share({
        files,
        title: `SheetPix (${files.length})`,
      });
    } else {
      showError(t('errShareFallback'));
    }
  } catch (err) {
    if (err?.name !== 'AbortError') {
      showError(t('errShareFallback'));
    }
  } finally {
    sharePhotosBtn.disabled = false;
    labelSpan.textContent = prevLabel;
  }
}

async function handleDownloadZip() {
  const selected = renderedPages.filter((p) => p.selected);
  if (!selected.length) return;

  if (selected.length === 1) {
    triggerDownload(selected[0].objectUrl, selected[0].filename);
    return;
  }

  hideError();
  const labelSpan = downloadZipBtn.querySelector('span');
  const prevLabel = labelSpan.textContent;
  downloadZipBtn.disabled = true;
  labelSpan.textContent = t('packingZip');

  try {
    const zip = new window.JSZip();
    for (const page of selected) {
      zip.file(page.filename, page.blob);
    }
    const zipBlob = await zip.generateAsync({ type: 'blob' });
    const zipUrl = URL.createObjectURL(zipBlob);
    triggerDownload(zipUrl, `${currentBaseName}-sheetpix.zip`);
    setTimeout(() => URL.revokeObjectURL(zipUrl), 15000);
  } catch (err) {
    console.error(err);
    showError(t('errGeneric'));
  } finally {
    downloadZipBtn.disabled = false;
    labelSpan.textContent = prevLabel;
  }
}

// Event bindings
dropZone.addEventListener('click', () => fileInput.click());
dropZone.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    fileInput.click();
  }
});

fileInput.addEventListener('change', (e) => {
  const file = e.target.files?.[0];
  if (file) renderPdfFile(file);
  fileInput.value = '';
});

['dragenter', 'dragover'].forEach((evt) => {
  dropZone.addEventListener(evt, (e) => {
    e.preventDefault();
    dropZone.classList.add('drag-over');
  });
});

['dragleave', 'drop'].forEach((evt) => {
  dropZone.addEventListener(evt, (e) => {
    e.preventDefault();
    dropZone.classList.remove('drag-over');
  });
});

dropZone.addEventListener('drop', (e) => {
  const file = e.dataTransfer?.files?.[0];
  if (file) renderPdfFile(file);
});

cancelBtn.addEventListener('click', () => {
  activeJobId++;
  progressCard.classList.add('hidden');
});

toggleAllBtn.addEventListener('click', () => {
  const allSelected = renderedPages.every((p) => p.selected);
  const next = !allSelected;
  renderedPages.forEach((p, idx) => {
    p.selected = next;
    const card = pagesGrid.children[idx];
    if (card) {
      card.classList.toggle('selected', next);
      const check = card.querySelector('.page-check');
      if (check) check.textContent = next ? '✓' : '';
    }
  });
  updateResultsMeta();
});

resetBtn.addEventListener('click', () => {
  cleanupPages();
  resultsSection.classList.add('hidden');
  hideError();
  fileInput.click();
});

sharePhotosBtn.addEventListener('click', handleSharePhotos);
downloadZipBtn.addEventListener('click', handleDownloadZip);

langToggle.addEventListener('click', () => {
  lang = lang === 'ko' ? 'en' : 'ko';
  applyLanguage();
});

lightboxClose.addEventListener('click', closeLightbox);
lightbox.addEventListener('click', (e) => {
  if (e.target === lightbox) closeLightbox();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !lightbox.classList.contains('hidden')) {
    closeLightbox();
  }
});

// Register PWA Service Worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

applyLanguage();
