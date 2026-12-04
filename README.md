# SOTM Role Dashboard

SOTM Google Sheet의 `2026` 탭을 읽어 역할 수행, 스피치 이력, 이번 주 아젠다를 보여주는 웹 대시보드입니다. 별도 아젠다 탭이 없으면 기본 일정을 사용합니다.

처음부터 같은 프로그램을 만드는 전체 과정은 [YTTM_BUILD_GUIDE_KO.md](YTTM_BUILD_GUIDE_KO.md)를 참고하세요.

## 실행

Node.js 18 이상이 설치된 환경에서 다음 명령을 실행합니다.

```powershell
npm start
```

## GitHub Pages

`main` 브랜치에 푸시하면 GitHub Actions가 사이트를 GitHub Pages에 배포합니다. 공개 사이트의 Refresh 버튼은 `2026`을 읽기 전용으로 다시 불러옵니다.

그다음 브라우저에서 [http://127.0.0.1:4173](http://127.0.0.1:4173)을 엽니다.

## 데이터 갱신

- 최초 접속 시 Google Sheet을 읽습니다.
- 서버는 일반 요청을 60초 동안 캐시합니다.
- 화면의 `Refresh` 버튼은 캐시를 우회하고 즉시 다시 읽습니다.
- Google Sheet이 링크를 통한 읽기를 허용하는 동안 별도 API 키는 필요하지 않습니다.

## 집계 기준

- 한국 시간 기준 오늘보다 이전인 정규 모임을 완료 모임으로 계산합니다.
- `No Meeting` 표시는 집계에서 제외합니다.
- `Speaker 1–2`는 `Speaker`, `Evaluator 1–2`는 `Evaluator` 역할로 합산합니다.
- 스피치 상세는 같은 열의 Speaker, Project, Title, Time, Evaluator 값을 연결합니다.
- 이번 주는 오늘 이후 가장 가까운 모임 날짜로 선택합니다.

## 멤버 명단 및 역할 배정

- SOTM 전용 Supabase의 `public.sotm_members`가 원본입니다. **멤버 관리 → Supabase에서 편집**을 누른 뒤 Table Editor에서 `sotm_members`를 선택합니다. 프로젝트 편집 권한이 있는 운영진만 변경할 수 있습니다.
- 이름은 `display_name`, 활동 여부는 `active`입니다. 삭제보다는 `active`를 꺼서 목록에서 제외하고, 사이트에서 **새로고침**합니다. 연락처 등 개인 정보는 입력하지 않습니다. 사이트는 활동 표시 이름만 읽으며 브라우저에서 직접 데이터베이스를 수정하지 않습니다.
- 역할, 연사, 평가자는 이름 일부를 검색한 뒤 목록에서 선택합니다. 이전 모임 기록, 공유 초안, 관리자 승인 흐름은 기존 Google Sheet에 유지됩니다. 시트에 남아 있는 기존 멤버 목록은 백업이며 더 이상 운영 사이트에서 읽지 않습니다.
