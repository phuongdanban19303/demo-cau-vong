# Hai hành trình phụ huynh — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Nếu Antigravity không có các skill này, dùng `.agents/skills/build/SKILL.md` và cùng thứ tự Red → Green → Refactor bên dưới. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Hoàn thiện trải nghiệm khám phá/học trước, cung cấp thông tin theo hai hành trình và chuyển sang kế hoạch sau xác nhận, với tài khoản demo và dữ liệu trình duyệt tách biệt.

**Architecture:** Tái dùng `home`, `solutions`, `assessment` và `roadmap`; thêm `parent-onboarding` cho readiness/form/prompt và `auth` cho session demo. `demo-shell` điều phối hai bộ tab; dữ liệu tách theo workspace, mọi writer gia đình/session đi qua coordinator chung, sandbox chỉ ở bộ nhớ.

**Tech Stack:** React 19, TypeScript strict, Vite, Vitest + Testing Library, CSS hiện có, localStorage/sessionStorage. Không thêm dependency hoặc backend mặc định.

**Spec:** [Đặc tả](../02-Specs/hanh-trinh-phu-huynh-kham-pha-va-ca-nhan-hoa.md).

**Trạng thái:** Implemented & Browser-Verified (`npm.cmd run verify` PASS + Chrome DevTools E2E 4 viewports & 8 screenshots PASS).

**Ngày lập:** 2026-12-03.

## Global Constraints

- Frontend demo; hai tài khoản demo trống A/B; không đăng ký thật, OTP, cloud sync, AI chẩn đoán, OCR hoặc CMS.
- Khám phá: Trang chủ / Học liệu / Hiểu con / Tài khoản. Đồng hành: Hôm nay / Học liệu / Lịch tập / Tiến bộ.
- Đủ dữ liệu và login không tự đổi shell; commit kế hoạch được xác nhận thành công mới đổi.
- Khách xem mọi học liệu hiện có; quiz không đánh giá trẻ hoặc quyết định readiness.
- Story → Spec → Plan → TDD; alias `@/`, public barrel, không `any`, TODO, FIXME, console.log hoặc nút giả.
- UI 2D pastel; tiêu đề thẻ <=7 từ, mô tả <=12 từ; mobile 360px, focus/keyboard/reduced-motion và IME.
- Mỗi pha lớn chạy `npm run verify` và checkpoint; trên PowerShell máy hiện tại dùng `npm.cmd run verify` vì `npm.ps1` bị execution policy chặn.
- Các draft docs này chỉ trở thành Approved khi chủ sản phẩm yêu cầu triển khai bộ bàn giao; không tự ghi lịch sử phê duyệt chưa có.

## Review Focus

1. Đăng xuất/chuyển tài khoản giữa lúc có ghi chờ: mutation không được ghi sang workspace mới hoặc làm lộ UI cũ — Tasks 2–3.
2. completed=true, quiz pass hoặc khung giờ mặc định: không được tạo readiness giả — Tasks 1, 7.
3. Guest/account cùng có dữ liệu: không tự ghép hai hồ sơ và phải phục hồi nếu chuyển thất bại — Task 3.
4. Đổi dữ liệu sau preview hoặc bấm xác nhận hai lần: không áp dụng lịch cũ sai dữ liệu hoặc cộng thưởng lại — Task 7.
5. Modal khác, IME, reduced-motion và lỗi storage: lời mời/lưu nháp không phá tương tác hoặc báo thành công giả — Tasks 5–6, 8.

## 1. Nền hiện tại và baseline cần xử lý

Khảo sát ngày 2026-12-03: không có module auth; full library 22 bài/7 nhóm đã có nhưng bị onboarding gate; Home có bốn bài mở riêng. `AssessmentFlow` chỉ nhập nhanh tên/năm sinh tùy chọn. `getRecommendationsForAssessment` nhận capabilities nhưng hiện chưa dùng nó để tính độ khó; không mô tả engine như AI hoặc tự điều chỉnh lâm sàng.

Lần `npm.cmd run verify` trước mọi chỉnh sửa tài liệu: typecheck/lint/format PASS; Vitest 21 FAIL / 152 PASS trên 38 file, nên build trong harness chưa chạy. Chạy production build riêng PASS. Rerun JSON đồng thời với build có thêm một lỗi timing test vẽ thưởng; test đó chạy riêng PASS, chưa kết luận đã sửa.

| Nhóm test baseline                               | Số lỗi ổn định | Chẩn đoán cần kiểm tra khi build                               |
| ------------------------------------------------ | -------------- | -------------------------------------------------------------- |
| `demo-showcase/demoShowcaseIntegration.test.tsx` | 4              | Selector Góc bố mẹ/Chơi ngay và kỳ vọng showcase/ABC/ông bà cũ |
| `now-next/nowNextFlow.test.tsx`                  | 5              | Lối vào Home cũ, Lịch tập bị onboarding gate                   |
| `quick-need/needRequests.test.tsx`               | 7              | Region hỗ trợ cũ và điều khiển ABC/ông bà cũ                   |
| `demo-shell/components/FamilyPrivacy.test.tsx`   | 3              | Dữ liệu minh họa/ông bà và entry cũ                            |
| `demo-shell/components/JournalState.test.tsx`    | 2              | Entry cũ và ghi chú Hiểu con từ feature cũ                     |

Đây là quan sát, chưa kết luận mọi test đều lỗi thời. Giữ các bất biến còn áp dụng: tiếp nhận nhu cầu, tránh xác nhận hai lần, timing chuyển hoạt động, bảo vệ dữ liệu và phần thưởng. Không phục hồi feature đã bỏ chỉ để thỏa selector cũ.

## 2. Bản đồ thay đổi

| Khu vực           | File tạo/sửa chính                                                                                                                                                                                | Trách nhiệm                                                                        |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Trạng thái chung  | Tạo `src/types/parentJourney.ts`; sửa `src/features/demo-shell/types/familyState.types.ts`                                                                                                        | Stage, section confirmation, activation, workspace type, schema 5                  |
| Domain onboarding | Tạo `src/features/parent-onboarding/services/journeyReadiness.ts`, `journeyDraft.ts`, `promptPolicy.ts`, `data/profileSections.data.ts`, `index.ts`                                               | Readiness, invalidation, metadata và điều kiện lời mời                             |
| Form/điều hướng   | Tạo `parent-onboarding/components/UnderstandChildView.tsx`, `ProfileSectionForm.tsx`, `PersonalizationPrompt.tsx`                                                                                 | Năm nhóm, hai nhánh, lời mời                                                       |
| Workspace         | Tạo `src/services/familyWorkspace.ts`, `familyWriteCoordinator.ts`; sửa `demo-shell/services/familyStateStorage.ts`, `hooks/useFamilyState.ts`                                                    | Key/backup/migration, lock chung, journal recovery, switch/sandbox và feedback ghi |
| Demo auth         | Tạo `src/features/auth/types/auth.types.ts`, `data/demoAccounts.data.ts`, `services/demoSession.ts`, `components/DemoAccountView.tsx`, `index.ts`; tạo `demo-shell/services/workspaceTransfer.ts` | Chọn A/B, session, transfer/backup/khôi phục                                       |
| Shell             | Sửa `demo-shell/components/DemoShell.tsx`, `ParentMobileShell.tsx`; tạo `demo-shell/services/parentNavigation.ts`                                                                                 | Hai bộ tab, overlay account/profile, phối hợp workspace                            |
| Home              | Sửa `home/components/HomePage.tsx`, `data/homeRoadmap.data.ts`, `index.ts`; tạo `home/data/discoveryContent.data.ts`, `components/KnowledgeArticleDetail.tsx`                                     | Trang chủ có nội dung thật, bài kiến thức, chung đường mở học liệu                 |
| Học liệu          | Sửa `solutions/components/SolutionsView.tsx`, `LearningMaterialDetail.tsx`, `types/solution.types.ts`, `index.ts`                                                                                 | Discovery context, saved/feedback, nhãn minh họa và CTA readiness                  |
| Kế hoạch          | Tạo `demo-shell/services/parentPlan.ts`; tái sử dụng `roadmap` và mở rộng `SchedulePreview.tsx`                                                                                                   | Bốn tuần xem đủ trước lưu, giờ cụ thể, fingerprint, activation, giữ lịch sử        |
| Style/UI          | Sửa `src/styles/index.css`; chỉ sửa `components/ui/Modal.tsx` khi test chứng minh thiếu focus semantics                                                                                           | Dùng lại tokens/2D, responsive, safe-area và accessibility                         |

Mỗi module mới có unit/component test đồng vị trí. File storage/auth/domain mới được export đúng ranh giới; không deep import nội bộ feature khác. Không scaffold file rỗng.

## 3. Các task triển khai theo TDD

### Task 0: Xác lập baseline và khôi phục harness hợp lệ

**Files:** Các test trong bảng baseline; `src/App.test.tsx`; `vault/04-Checkpoints/`.

**Interfaces:** Giữ hành vi Home-first và các feature đang hỗ trợ. Sửa production chỉ khi tái hiện được regression thực sự; dùng systematic-debugging nếu có skill.

- [ ] Đọc User Story/Spec/ADR/Plan và các spec cũ được thay thế; ghi phê duyệt dựa trên yêu cầu triển khai thực của chủ sản phẩm.
- [ ] Chạy `npm.cmd run verify`, ghi kết quả hiện tại vào checkpoint, không lấy số baseline ở tài liệu này làm kết quả mới.
- [ ] Phân loại từng test fail thành selector/fixture cũ, kỳ vọng feature đã bỏ hoặc regression còn giá trị; ghi lý do từng thay đổi coverage.
- [ ] Giữ hoặc chuyển test bất biến sang Home-first/current UI; test regression thực phải fail trước sửa code. Không xóa cả suite hoặc tăng timeout hàng loạt.
- [ ] Chạy từng suite liên quan rồi full harness; PASS là nền để chuyển Task 1. Nếu có lỗi ngoài phạm vi chưa thể xử lý, dừng mốc build với báo cáo cụ thể, không tuyên bố harness xanh.

### Task 1: Domain readiness và bản nháp duy nhất

**Files:** `src/types/parentJourney.ts`; `parent-onboarding/services/journeyReadiness.ts`, `journeyDraft.ts`, `data/profileSections.data.ts`, `index.ts`; test `journeyReadiness.test.ts`, `journeyDraft.test.ts`.

**Interfaces:** Dùng đúng các type trong Spec §5.2. Export `createParentJourneyState(): ParentJourneyState`, `getJourneyReadiness(input: JourneyReadinessInput, now: Date): JourneyReadiness`, `invalidateJourneySections(journey: ParentJourneyState, sections: ProfileSection[]): ParentJourneyState`. Constants mô tả thứ tự 5 section và options UI dùng lại từ assessment public API.

- [ ] **Red:** Viết `does not treat quick entry or unknown defaults as ready`: completed=true, default morning, unknown capabilities → canPreviewPlan=false; `allows concern-based material suggestions before completion` → true cho gợi ý, false cho lịch.
- [ ] **Red:** Viết `requires confirmed about concerns capabilities goals availability`: bỏ từng xác nhận một thì missingSections chứa đúng nhóm; có tất cả dữ liệu hợp lệ thì true với cả exploring/assessed/unsure.
- [ ] **Red:** Viết `rejects non-skill or unrelated goals, invalid year and overlapping windows`; `does not upgrade readiness merely by changing stage`; giữ đủ dữ liệu và kiểm tra 1–2 skill goals.
- [ ] Chạy `npm.cmd exec -- vitest run src/features/parent-onboarding/services/journeyReadiness.test.ts src/features/parent-onboarding/services/journeyDraft.test.ts`; xác nhận fail vì behavior chưa có.
- [ ] **Green:** Implement pure domain, dùng năm từ `now`, goal catalog hiện có; concerns đổi thì bỏ xác nhận concerns/goals, capabilities đổi thì bỏ capabilities/goals, profile đổi bỏ about, giờ đổi bỏ availability. Stage đổi bỏ about, không xóa field.
- [ ] **Refactor:** Chạy lại PASS; không suy kết luận chẩn đoán; không lưu cached readiness. Map AC-04/05/07/08/12/13/15.

### Task 2: Schema 5, workspace storage và migration

**Files:** `src/services/familyWorkspace.ts`, `familyWriteCoordinator.ts`, `demo-shell/types/familyState.types.ts`, `services/familyStateStorage.ts`, `hooks/useFamilyState.ts`; tests `src/services/familyWorkspace.test.ts`, `familyWriteCoordinator.test.ts`, `familyStateStorage.test.ts`, `useFamilyState.test.tsx`.

**Interfaces:** `FamilyWorkspace` từ shared types. Export `getFamilyWorkspaceKey(workspace): string`, `withFamilyWriteTransaction<T>(action: () => T): Promise<T>`, `recoverFamilyWriteJournal(): Promise<{ ok: boolean }>`; coordinator lấy lock chung một lần, recovery trước action và không gọi một hàm public lại lấy lock ở bên trong action. Đổi storage API thành `loadAndMigrateFamilyState(workspace: FamilyWorkspace, migrateWithAnchor?: string): LoadFamilyStateResult` và `updateFamilyStateAtomically(workspace: FamilyWorkspace, updater: (previous: FamilyState) => FamilyState, migrateWithAnchor?: string, onCommitted?: (result: UpdateFamilyStateResult) => void): Promise<UpdateFamilyStateResult>`. Các thao tác migration có ghi phải chạy bên trong startup transaction sau recovery. Hook nhận `workspace` và options `{ mode: 'persistent' | 'sandbox' }`, trả thêm `commitState(updater): Promise<UpdateFamilyStateResult>` cho hành động phải đợi thành công; giữ `setState` optimistic cho nhập liệu. Mode sandbox dùng record trống ở bộ nhớ, không read/write/subscribe localStorage; đổi mode phải unload data cũ.

- [ ] **Red:** Kiểm thử 3 key độc lập; migrate guest một lần/backup nguyên vẹn; legacy có tasks/log/pending giữ active; completed-only về khám phá; record hỏng và quota không bị ghi đè; reset ghi record trống và refresh không tái nhập legacy.
- [ ] **Red:** Kiểm thử IME/controlled input không revert; hai tab không cộng thưởng hai lần; chuyển workspace khi mutation chờ không ghi sang key mới; bỏ qua callback cũ sau switch.
- [ ] **Red:** Tab khác nhận session event giữa transfer prepared không render dữ liệu chưa commit: reader đợi coordinator, recovery rồi đọc session + family cùng snapshot; bỏ snapshot cũ nếu đã có session/mutation mới hơn. Khi recovery lỗi, hiện retry và ẩn dữ liệu riêng.
- [ ] Chạy `npm.cmd exec -- vitest run src/services/familyWorkspace.test.ts src/features/demo-shell/services/familyStateStorage.test.ts src/features/demo-shell/hooks/useFamilyState.test.tsx` và xác nhận fail đúng invariant mới.
- [ ] **Green:** Thực hiện schema5/normalize/coordinator lock `app-cau-vong-family-write-v5`, giữ fallback IndexedDB hiện có, không lồng lock. Wrap cả read/storage errors. Backup trước migrate; không tự chuyển source cũ sang A/B. Thêm state metadata `materialLastOpenedAt` theo spec.
- [ ] Cập nhật mọi writer/call-site key cứng, reset/debug và đổi thưởng. Shell dùng public pure `applyRewardRedemptionToState` bên trong `commitState` để đi qua lock chung, thay gọi `redeemRewardAtomically` dùng key-lock riêng; sandbox dùng cùng pure helper chỉ trên bộ nhớ. Snapshot workspace lúc enqueue, không đọc workspace mới trong callback cũ.
- [ ] **Red/Green:** Thêm sandbox integration test cho chơi/đổi thưởng/vẽ/need/pending → thoát → guest/account không thay đổi; UI có label mẫu và không nhập dữ liệu mẫu khi login.
- [ ] **Refactor:** Chạy PASS các storage/reward/IME tests; kiểm thử multi-tab; checkpoint sau thay đổi kiến trúc. Map AC-18/21/22/23/25/26/28.

### Task 3: Đăng nhập demo và chuyển bản nháp an toàn

**Files:** Module `auth` trong bản đồ; `demo-shell/services/workspaceTransfer.ts`; tests `auth/services/demoSession.test.ts`, `auth/components/DemoAccountView.test.tsx`, `demo-shell/services/workspaceTransfer.test.ts`.

**Interfaces:** `DemoAccountId = 'demo-parent-a' | 'demo-parent-b'`; `DemoSession = { accountId: DemoAccountId; signedInAt: string }`. Export `readDemoSession(): DemoSession | null`, `saveDemoSession(session: DemoSession | null): Promise<{ ok: boolean }>` qua coordinator và component `DemoAccountView`. `transferGuestWorkspace(target: FamilyWorkspace, mode: 'use-guest' | 'use-account' | 'start-empty'): Promise<{ ok: true } | { ok: false; reason: 'storage' | 'conflict' }>` là orchestration trong shell, không nằm trong auth. Chỉ nhận target demo-account tại runtime. `start-empty` chỉ hợp lệ nếu target trống; `use-account`/`start-empty` không reset guest. Khi đã ở A và đổi B chỉ mở B, không nhập A thành guest.

- [ ] **Red:** Khách mở view thấy nhãn demo/local; A/B chưa có dữ liệu; invalid session trả guest; login không set activatedAt.
- [ ] **Red:** Có guest + target đã có dữ liệu thì không tự merge; thay có backup và giữ ID; dùng account giữ guest riêng; lỗi ghi đích/session giữ nguồn, UI và session cũ; logout/switch không sao chép dữ liệu.
- [ ] Phân biệt workspace trống bằng dữ liệu người dùng theo Spec §4.6, không bằng sự tồn tại key; navigation/date/schema/default morning không tạo conflict giả. Stage/câu trả lời/học liệu/cài đặt khác mặc định là dữ liệu phải bảo vệ.
- [ ] Chạy ba test file trên, xác nhận fail; dùng fake storage errors chứ không gọi server.
- [ ] **Green:** Triển khai selector A/B và dialog lựa chọn bản nháp. Dùng coordinator chung, không nested lock hoặc gọi public session writer đã khóa trong transfer action. Journal lưu transactionId, before/after nguyên văn cho source/target/session và phase prepared/committed: backup → prepared → đích → session → guest trống → committed → dọn journal. Trước committed lỗi thì rollback before; recovery prepared rollback, committed redo after; failure dọn sau committed chỉ giữ journal để lần sau dọn. Nếu recovery chưa ghi được, chặn render dữ liệu riêng và báo thử lại.
- [ ] **Refactor:** Kiểm tra lỗi/crash tại từng phase, session event giữa hai tab và dữ liệu modal không còn hiện sau logout. Map AC-16/17/18/22/23/27/28.

### Task 4: Shell khám phá và thư viện mở

**Files:** `demo-shell/components/DemoShell.tsx`, `ParentMobileShell.tsx`, `services/parentNavigation.ts`; `home/components/HomePage.tsx`; `solutions/components/SolutionsView.tsx`, `LearningMaterialDetail.tsx`, `types/solution.types.ts`, barrels; style và tests tương ứng.

**Interfaces:** Export pure `getParentNavigationMode(journey: ParentJourneyState): 'discovery' | 'active'` từ shell service: activatedAt hoặc legacyActivated → active. `ParentMobileShellProps` thêm navigationMode và callbacks account/understand; active tab vẫn dùng ParentTab đã mở rộng. `SolutionsViewProps` thêm context, `savedMaterialIds`, `materialFeedback`, `onToggleSaved(materialId)`, `onMaterialFeedback(materialId, value)`, `onRequestPersonalization()`. Tái dùng callbacks viewed/completed/quiz.

- [ ] **Red:** App cold start có đúng 4 discovery tabs, không form/popup; đăng nhập incomplete vẫn 4 tab đó; active plan có 4 active tabs. Home và library hoàn thành cùng bài → chỉ một material progress.
- [ ] **Red:** Khách tìm kiếm/lọc/xem hết catalog/lưu bài/làm quiz mà không điền; query rỗng có Xóa bộ lọc; `onRequestPersonalization` không tạo task và không tự gán vấn đề; lastOpenedAt cập nhật từ cả hai entry, mở lại bài chưa xong gần nhất từ đầu.
- [ ] Chạy `npm.cmd exec -- vitest run src/features/demo-shell/components/ParentMobileShell.test.tsx src/features/solutions/components/SolutionsView.test.tsx src/features/home/components/HomePage.test.tsx src/App.test.tsx`; xác nhận các case mới fail.
- [ ] **Green:** Bỏ gate phủ toàn app, render form chỉ khi mở Hiểu con. Home render trong shell khám phá; cùng entry/callback bài học từ mọi nơi. Thay các assertion cũ cấm login/Hiểu con đúng phạm vi superseded; vẫn cấm tái xuất hiện giáo viên/chuyên gia/showcase cũ.
- [ ] Loại lối tắt từ quiz/history tới buildTrainingPlanFromSurvey và fallback vấn đề. Bài xem thử không ghi task/log/sao của trẻ; Góc con mẫu chuyển hook sandbox, không dùng persisted parent data làm mẫu. Login hoặc đổi session đóng sandbox.
- [ ] **Refactor:** PASS tests; giữ route-like state hiện có, không thêm router dependency. Map AC-01/02/03/08/09/25/26/29.

### Task 5: Hiểu con với hai nhánh và năm nhóm

**Files:** `parent-onboarding/components/UnderstandChildView.tsx`, `ProfileSectionForm.tsx`, `data/profileSections.data.ts`; tests tương ứng và `assessment/assessmentFlow.test.tsx` cho behavior được thay thế.

**Interfaces:** `UnderstandChildView` nhận `input: JourneyReadinessInput`, `onChange(input: JourneyReadinessInput): void`, `onPreviewPlan(): void`, `storageStatus: 'saved' | 'saving' | 'error'`, `onRetrySave(): void`. Draft cập nhật một nguồn onboarding; component không đọc/ghi localStorage riêng. Nhánh assessed dùng externalAssessment và các field có cấu trúc chung.

- [ ] **Red:** Chọn ba stage; đổi stage giữ field; chọn nhóm mở đúng form; tối đa ba câu đồng thời; bỏ dở/refresh giữ dữ liệu; Chưa rõ không unlock plan.
- [ ] **Red:** Assessed điền sẵn hợp lệ → không hỏi lại; professional text không tự map thành symptom/goal; mục tiêu ngoài catalog không bị thay tự động; gõ tiếng Việt không mất chữ.
- [ ] **Red:** Xác nhận rồi sửa field mất xác nhận liên quan; xóa concern giữ goal cũ dưới dạng nháp không hợp lệ, từng goal phải thuộc concern; invalid year/clock/overlap có lỗi tại field; save lỗi không hiện Đã lưu và có retry.
- [ ] Chạy `npm.cmd exec -- vitest run src/features/parent-onboarding`; xác nhận fail trước implementation.
- [ ] **Green:** Dùng public constants của assessment; five-section summary, progressive fields, navigation quay lại. Thay call-site quick-entry bằng flow mới, không khôi phục survey dài toàn màn hoặc sử dụng `understanding-profile` cũ.
- [ ] **Refactor:** PASS và kiểm tra a11y/IME thủ công. Map AC-04/05/06/07/12/13/15/24.

### Task 6: Trang chủ theo tiến trình, kiến thức và lời mời có giới hạn

**Files:** `home/data/discoveryContent.data.ts`, `components/KnowledgeArticleDetail.tsx`, HomePage; `parent-onboarding/services/promptPolicy.ts`, `components/PersonalizationPrompt.tsx`; tests đồng vị trí.

**Interfaces:** `DiscoveryContentItem` gồm id, displayTitle, shortDescription, illustrationKey, bodySections, sourceTitle/sourceUrl tùy loại và publishedAt tùy nguồn; bài hướng dẫn app ghi Nguồn: Hướng dẫn App Cầu Vồng. `shouldShowPersonalizationPrompt(input: { readiness: JourneyReadiness; journey: ParentJourneyState; shownThisSession: boolean; eligibleEvent: boolean; blocked: boolean; now: Date }): boolean`; `getPromptSnoozedUntil(now: Date): string` cộng 72h. Cờ session thuộc tab trình duyệt, không reset vì login.

- [ ] **Red:** Mốc chưa điền/điền dở/đủ dữ liệu hiển thị đúng CTA/nhóm thiếu, không % giả; Học tiếp chỉ khi có tiến trình; mỗi card đi tới nội dung thật.
- [ ] **Red:** Sự kiện đóng bài hoàn thành hoặc bài viết Đã đọc đủ điều kiện; đầu phiên/đang player/quiz/form/login/SOS/Góc con/modal khác không bật. X/Escape/Để sau cùng snooze72h; +71h59m không mở, +72h có thể mở trong phiên mới; refresh/login cùng phiên không mở lần hai.
- [ ] Chạy Home/prompt tests, xác nhận fail; dùng fake clock, không test bằng chờ thực 72h.
- [ ] **Green:** Đúng thứ tự 6 khối theo Spec; tái dùng assets, tối thiểu ba bài hướng dẫn app có nội dung hoàn chỉnh; nguồn y tế phải xác minh trước thêm, không viết tin tức giả. Không bật auto carousel/audio.
- [ ] **Refactor:** Chỉ một dialog có focus tại một thời điểm, đóng trả focus; persist snooze/settings theo workspace. Map AC-10/11/24.

### Task 7: Xem trước, xác nhận và cập nhật kế hoạch

**Files:** `demo-shell/services/parentPlan.ts`, `components/DemoShell.tsx`; `roadmap/components/SchedulePreview.tsx` và `roadmap/schedulePreview.test.tsx`; tạo `demo-shell/services/parentPlan.test.ts`, `demo-shell/components/ParentPlanActivation.test.tsx`.

**Interfaces:** `ParentPlanDraft = { sourceFingerprint: string; roadmapStartDate: string; duration: RoadmapDuration; snapshot: AssessmentSnapshot; selectedGoals: GoalSelection[]; tasks: TimetableTask[] }`; `createParentPlanDraft(input: JourneyReadinessInput, now: Date, existingPlan?: { roadmapStartDate: string; duration: RoadmapDuration }): ParentPlanDraft | null`; `applyParentPlanDraft(previous: FamilyState, draft: ParentPlanDraft, now: Date): FamilyState | null`. New plan mặc định `duration: '1m'` và anchor tuần hiện tại; update truyền existingPlan để giữ anchor/horizon. Fingerprint tính deterministic từ stage/concerns/profile/capabilities/goals/confirmed windows/anchor/horizon, không từ thời điểm render hoặc lịch sử xem. Draft có snapshot ID ổn định để nhận ra apply lặp và trả state không đổi. Task IDs có prefix anchor để không đụng ID của kế hoạch khác ngày. Giữ draft trong bộ nhớ; refresh dựng lại, không tự kích hoạt. `SchedulePreviewProps` thêm `duration`, `startDate`, `onDraftChange?`; hiển thị được đủ horizon và ngày/giờ thật, giữ `onApply(tasks)` cho danh sách đã chỉnh.

- [ ] **Red:** Readiness thiếu → null; đủ → đúng 1–2 goals, bốn tuần theo anchor hiện tại, chỉ goal skill đã xác nhận, reason theo concern thực; preview/cancel không thay persisted tasks. Thử kích hoạt giữa tuần, cuối tuần và khoảng hôm nay đã kết thúc: không sinh task quá khứ.
- [ ] **Red:** Profile đổi sau preview → fingerprint stale, apply trả null và yêu cầu xem lại; guest bấm lưu → login rồi xem lại; login hủy không mất draft; double click chỉ có một activation/snapshot.
- [ ] **Red:** Commit storage lỗi không đổi shell; cập nhật plan giữ task hoàn thành/past task/log/sao, không nhân reward; reference-only không sinh lịch; khoảng giờ ngắn hơn bài hoặc draft trống không kích hoạt; committed tasks chính xác bằng danh sách đã review, không thêm tuần/goal ẩn.
- [ ] Chạy `npm.cmd exec -- vitest run src/features/demo-shell/services/parentPlan.test.ts src/features/demo-shell/components/ParentPlanActivation.test.tsx src/features/roadmap/schedulePreview.test.tsx`; xác nhận fail.
- [ ] **Green:** Dùng public goal catalog và `generateSevenDayPreviewSchedule` cho từng tuần trong horizon; plan mới là tuần 1–4, update dùng DURATION_WEEKS_COUNT của horizon cũ. Gắn timeWindow đã xác nhận, lọc ngày/giờ đã qua và kiểm tra thời lượng. Không gọi engine triệu chứng/preset lúc apply. Mặc định mở tuần hiện tại còn task nhưng chọn xem được cả horizon; task ID có prefix anchor giữ ổn định. Thông tin đồng hành từ ba capability được hiển thị và gắn `personalNote`, không tự sáng tác luật độ khó hoặc hứa cá nhân hóa lâm sàng. Nếu horizon đã kết thúc hoặc không còn task hợp lệ thì báo không có lịch để áp dụng, không kích hoạt từ draft trống.
- [ ] Commit snapshot/goals/profile/tasks/anchor/duration/activatedAt qua `commitState` một transaction, check session/readiness/fingerprint và giờ còn hợp lệ trước ghi; chỉ thành công mới chuyển Today. Đổi ngày khiến draft hết hạn thì yêu cầu xem lại. Update active plan giữ anchor/horizon hiện có, dùng `applySchedulePreviewPreservingHistory` với currentWeek/today; không đổi tuần lịch của history hoặc reset sao. Legacy giữ horizon cũ.
- [ ] **Refactor:** PASS full activation/history suites. Map AC-14/15/16/19/20/30.

### Task 8: Rà soát hồi quy, responsive và bàn giao kết quả

**Files:** Các integration tests hiện có, `src/styles/index.css`, checkpoint và trạng thái tài liệu. Không thêm tính năng ngoài spec trong pha này.

**Interfaces:** Sản phẩm cuối đúng AC-01…AC-30; tất cả thao tác private đọc/ghi theo workspace. Các API legacy chỉ giữ tạm nếu còn call-site; xóa wrapper chết sau migration tests.

- [ ] Thêm regression còn thiếu: account switch trong pending activity/reward; Home↔child↔parent; storage lỗi khi import; thư viện khách đầy đủ; browser refresh ở mỗi giai đoạn; lựa chọn stage không gán chẩn đoán.
- [ ] Chạy test liên quan rồi `npm.cmd run verify` đầy đủ. Nếu fail mới, tìm nguyên nhân, sửa, chạy lại; không đổi assertion để che lỗi.
- [ ] Browser subagent kiểm tra tại 360×800, 390×844, 768×1024 và 1280×800; chụp các màn theo checklist bên dưới. Kiểm tra keyboard, reduced motion, safe-area, IME, storage disabled/quota simulation, không console error.
- [ ] Đối chiếu feature imports/no-placeholder và so sánh mọi AC với test; ghi checkpoint thực, ghi Supermemory chỉ nếu có tool. Không ghi PASS cho bước chưa chạy.
- [ ] Bàn giao summary các file thay đổi, ảnh màn hình, test output, giới hạn local demo, cách chạy và rollback bằng backup. Không tự publish/push khi chỉ được yêu cầu local implementation.

## 4. Checklist hình ảnh và kịch bản nghiệm thu

| Màn cần ảnh                     | Điều cần chứng minh                                                                |
| ------------------------------- | ---------------------------------------------------------------------------------- |
| Khách mới / Trang chủ           | Hero 2D, CTA học trước, bốn tab, không popup ngay                                  |
| Khách / Học liệu / bài chi tiết | Tìm/lọc/mở bài, nhãn Bài minh họa, lưu tiến trình, quiz tùy chọn                   |
| Hiểu con / đang tìm hiểu        | Năm nhóm, câu hỏi ngắn, Chưa rõ và tiếp tục phần thiếu                             |
| Hiểu con / đã được đánh giá     | Lối dùng thông tin đã có, không yêu cầu tải giấy hoặc điền lại                     |
| Đã login nhưng chưa đủ          | Vẫn bộ tab khám phá, dữ liệu A/B tách biệt                                         |
| Popup sau bài                   | Đóng được, không chồng player/form, CTA đúng nhóm                                  |
| Xem trước kế hoạch              | Mục tiêu/lý do/thông tin đồng hành, xem đủ 4 tuần với giờ thật, hủy không đổi lịch |
| Đã kích hoạt                    | Bốn tab đồng hành, mở profile/account qua header                                   |

Luồng demo chính: guest → bài học → Hiểu con exploring → nháp → Demo A → xem lịch → xác nhận → Today. Luồng thứ hai: guest → assessed → dùng thông tin sẵn → xem lịch trước login → Demo B → xác nhận. Luồng bảo vệ: B logout → guest trống → A còn nguyên → đổi hồ sơ/hủy preview không mất lịch.

## 5. Ủy thác và thứ tự phụ thuộc

- `research`: baseline, call-sites và content inventory; không thay quyết định sản phẩm.
- Implementer chính làm Tasks 1→2→3 vì hợp đồng/state phụ thuộc nhau. Sau Task 1, nội dung Home và prompt-policy tests có thể chuẩn bị độc lập; tích hợp sau Task 4–5. Không cho hai agent đồng thời sửa DemoShell.
- `test-runner`: full harness sau mốc lớn; trả kết quả ngắn và log khi fail.
- `browser`: kiểm tra UI sau có bản chạy thật; không dùng ảnh mock để tuyên bố UI đã pass.
- `code-reviewer`: audit storage/migration/activation và AC coverage trước ship.
- Không cần worktree chỉ để viết tài liệu. Khi bắt đầu code, xem trạng thái git và chọn isolation theo skill/workspace hiện có, giữ nguyên thay đổi của người khác.

## 6. Definition of Done

- Tất cả luồng đã nêu hoạt động thật trong frontend demo; nút có kết quả, không màn rỗng hoặc dữ liệu giả được gắn như dữ liệu người dùng.
- Các test baseline có quyết định giữ/chuyển/bỏ kỳ vọng cũ được giải thích, không mất coverage bất biến.
- Full verify PASS, browser evidence đạt checklist, không mất dữ liệu cũ/IME/reward concurrency.
- Cập nhật trạng thái docs theo thực tế và checkpoint; phần chưa làm được báo riêng, không tự chuyển Implemented.
