# explain-selection

Claude 데스크톱 앱의 Code 세션에서, 응답 속 단어나 문장을 선택해 우클릭하면 나오는 메뉴에 **「자세히 알아보기」** 를 추가하는 mod입니다. 누르면 선택한 텍스트가 그 대화에서 무슨 뜻인지 옆 패널에 설명해 줍니다.

A Claude Code mod for the desktop app: select text in a reply, right-click, and pick 「자세히 알아보기」 ("Learn more") to get an explanation of the selection, in context, in a side pane.

## 설치

터미널에서 연 Claude Code 세션의 프롬프트에 입력합니다.

```
/plugin install explain-selection --marketplace 1-edge/claude-explain-selection
```

마켓플레이스를 추가할지 물으면 `y`를 누르고, 이어서 적용 범위(scope)를 고릅니다.

셸에서 바로 설치할 수도 있습니다.

```
claude plugin install explain-selection --marketplace 1-edge/claude-explain-selection
```

## 사용법

1. Claude 응답에서 궁금한 단어나 문장을 드래그해 선택합니다.
2. 선택 영역을 우클릭하고 「자세히 알아보기」를 누릅니다.
3. 옆 패널에 설명이 나타납니다. 메인 대화에는 아무것도 추가되지 않습니다.

## 동작 방식

- **모델**: 세션에서 쓰는 모델과 상관없이 항상 Claude Haiku를 `effort: low`로 호출합니다. 호출 비용은 세션 사용량에 합산됩니다.
- **맥락**: 대화 전체가 아니라, 선택한 텍스트가 들어 있는 응답과 그 직전 사용자 메시지 하나만 보냅니다. 해당 응답을 찾지 못하면 마지막 응답과 그 직전 사용자 메시지를 씁니다.
- **출력 형식**: 선택한 텍스트가 단어·용어인지 문장·구절인지 모델이 판별해 둘 중 하나의 형식으로 답합니다.
  - 단어·용어: 한 줄 정의 / 이 대화에서의 의미 / 일반적인 뜻 / 예시 / 관련 개념
  - 문장·구절: 쉽게 풀어쓰기 / 이 대화에서의 의미 / 핵심 용어 / 그래서 무엇을 뜻하나
- **길이 제한**: 선택 텍스트 4,000자, 응답 12,000자, 사용자 메시지 4,000자를 넘는 부분은 잘라서 보냅니다.

## 제한 사항

- 우클릭 메뉴 확장은 **데스크톱 앱에서만** 동작합니다. 터미널에서는 메뉴 항목이 나타나지 않습니다.
- 텍스트를 선택한 직후 뜨는 작은 메뉴(「사이드 채팅」, 「인용」)에는 항목을 추가할 수 없어, 우클릭 메뉴를 사용합니다.
- 이 mod가 쓰는 플러그인 API는 early access 단계라 Claude Code 릴리스에 따라 바뀔 수 있습니다. Claude Code 2.1.331에서 작성하고 테스트했습니다.

## 개발

```
claude plugin validate .
claude plugin test .
```
