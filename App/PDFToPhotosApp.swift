import SwiftUI
import UniformTypeIdentifiers

@main
struct PDFToPhotosApp: App {
    var body: some Scene {
        WindowGroup {
            HomeView()
        }
    }
}

private struct HomeView: View {
    @State private var showPicker = false
    @State private var isConverting = false
    @State private var status = ""

    var body: some View {
        VStack(alignment: .leading, spacing: 20) {
            Image(systemName: "photo.on.rectangle.angled")
                .font(.system(size: 46))
                .foregroundStyle(.indigo)
                .accessibilityHidden(true)

            Text("사진에 추가")
                .font(.largeTitle.bold())

            Text("PDF의 각 페이지를 사진 한 장으로 저장해요.")
                .font(.title3)

            Text("파일 앱에서 PDF를 열고 공유 버튼을 누른 다음, 하단 목록에서 ‘사진에 추가’를 선택하세요.")
                .foregroundStyle(.secondary)

            Button {
                showPicker = true
            } label: {
                Label("PDF 선택", systemImage: "folder")
            }
            .buttonStyle(.borderedProminent)
            .tint(.indigo)
            .disabled(isConverting)

            if isConverting {
                ProgressView()
            }
            if !status.isEmpty {
                Text(status).font(.callout)
            }
        }
        .padding(28)
        .frame(maxWidth: 420, alignment: .leading)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .fileImporter(isPresented: $showPicker, allowedContentTypes: [.pdf], onCompletion: convert)
    }

    private func convert(_ result: Result<URL, Error>) {
        isConverting = true
        status = "PDF 여는 중…"
        Task { @MainActor in
            defer { isConverting = false }
            do {
                let count = try await PhotoConversion.save(pdf: result.get()) { progress in
                    status = progress.title
                }
                status = "사진 \(count)장 저장 완료"
            } catch {
                status = error.localizedDescription
            }
        }
    }
}
