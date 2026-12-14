# SheetPix — PDF to Photos, Zero Server Uploads

![SheetPix Cover](media/SheetPix-cover.png)

> **카톡 같은 메신저로 PDF를 받았을 때, 사진첩에 넣어두고 빠르게 꺼내 보고 싶은데 매번 외부 변환 사이트에 서버 업로드해야 해서 불편했습니다.**  
> **그래서 그냥 공유 버튼 딸깍 → 목록에서 선택 한 번으로 사진 앱에 바로 저장되도록 만들었습니다.**
>
> *Ever received a PDF in chat and wanted it right in your camera roll — without uploading private files to some random web converter? Tap Share → pick SheetPix → done. 100% on-device.*

- **Live Web App (PWA, \$0)**: https://dhodhdtm.github.io/sheetpix/
- **Gumroad (\$0+ Pay What You Want)**: https://dhodhdtm.gumroad.com/l/sheetpix
- **Privacy**: **100% On-Device** — files never leave your phone or browser. Zero servers, zero tracking.
- **License**: MIT

---

## 1. 바로 써보기 (Web App / PWA)

별도 설치 없이 브라우저에서 바로 PDF를 PNG/JPEG 사진으로 변환할 수 있습니다.
- 열기: **https://dhodhdtm.github.io/sheetpix/**
- PDF 선택 → 기기 내 즉시 변환 → **사진 앱에 저장(공유 시트)** 또는 **ZIP 다운로드**
- iPhone Safari에서 `공유 → 홈 화면에 추가`를 해두면 앱처럼 바로 실행됩니다.

---

## 2. iPhone 공유 버튼 딸깍 버전 (iOS Share Extension)

카톡·파일 앱에서 PDF를 열고 **공유 버튼 → 목록에서 `사진에 추가`**를 누르는 것만으로 각 페이지가 PNG로 변환되어 사진 보관함에 바로 저장됩니다.

### 아이폰에 설치하기 (무료 Apple 계정 가능)
1. Mac에서 Xcode로 `PDFToPhotos.xcodeproj`를 엽니다.
2. **Signing & Capabilities**에서 `PDFToPhotos`와 `AddToPhotos` 두 타깃에 본인 Team(**Personal Team** 포함)을 지정합니다.
3. 번들 ID 충돌 시 두 타깃의 ID를 변경합니다(확장 ID는 앱 ID 뒤에 `.addtophotos`).
4. 아이폰을 연결하고 **Run (`⌘R`)**을 누릅니다.

### 사용하기
1. 카톡·파일 앱 등에서 PDF를 열고 **공유** 버튼을 누릅니다.
2. 공유 목록에서 **사진에 추가**를 선택합니다. (처음에는 **동작 편집**에서 켜두면 다음부터 바로 보입니다.)
3. 사진 추가 권한을 허용하면 모든 페이지가 **사진 앱 → 최근 저장된 항목**에 저장됩니다.

---

## Support / Level 2 Roadmap

이 도구가 도움이 되셨다면 [Gumroad (\$0+)](https://dhodhdtm.gumroad.com/l/sheetpix)에서 커피 한 잔으로 응원해 주세요.  
사용자 반응이 모이면 Apple Developer Program 등록 후 **App Store 정식 출시**로 이어갈 예정입니다.
