window.MAZE_STAGES['stage01'] = {
  id: 'stage01',
  title: '1층: 그림자 기록보관소',
  difficulty: '중급',
  visionRadius: 2,
  persistentFog: false,
  description: '기록보관소는 3개의 잠긴 구역(청동 격벽 → 서고 비밀 금고 → 마스터 석문)으로 나뉘어 있습니다. 3개의 자물쇠를 모두 해독해야만 출구로 탈출할 수 있습니다.',
  grid: [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,2,0,0,1,4,0,0,1,0,0,0,0,4,1],
    [1,0,1,0,1,1,1,0,1,0,1,1,1,0,1],
    [1,0,1,0,0,0,0,0,6,0,1,4,0,0,1],
    [1,4,1,1,1,0,1,1,1,0,1,1,1,0,1],
    [1,0,0,0,0,0,1,0,1,0,0,0,1,0,1],
    [1,1,1,1,1,1,1,1,1,0,1,1,1,1,1],
    [1,4,0,0,0,0,0,0,1,6,0,0,0,0,1],
    [1,0,1,1,1,1,1,1,1,0,1,1,1,0,1],
    [1,0,0,0,1,0,0,0,0,0,0,0,1,0,1],
    [1,1,1,0,1,0,1,1,1,1,1,0,1,0,1],
    [1,4,0,0,0,0,1,0,0,0,1,0,0,0,1],
    [1,0,1,1,1,1,1,0,1,0,1,1,1,6,1],
    [1,0,0,0,0,0,0,0,1,0,0,0,0,3,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
  ],
  clues: [
    {
      id: 's1_doc1',
      r: 4,
      c: 1,
      title: '고대 기호-숫자 대응표 (제1구역)',
      htmlContent: `
        <table class="cipher-table">
          <tr><th>기호</th><th>☀ (태양)</th><th>☽ (달)</th><th>★ (별)</th><th>❖ (다이아)</th><th>⚓ (닻)</th></tr>
          <tr><td><strong>기본값</strong></td><td>4</td><td>7</td><td>2</td><td>9</td><td>5</td></tr>
        </table>
        <div class="cipher-note">※ 주의: 짝수 기본값을 가진 기호는 자물쇠 입력 시 <strong>+1</strong>을 더해 적용한다.</div>
      `
    },
    {
      id: 's1_doc2',
      r: 1,
      c: 5,
      title: '청동 격벽 각인 메모 (제1구역)',
      htmlContent: `
        청동 격벽의 3자리 비밀번호는 다음 기호 순서로 배열된다:<br/>
        <strong>[ ☽ ] — [ ☀ ] — [ ★ ]</strong><br/>
        <span style="color:#94a3b8;">(대응표의 기본값과 짝수 보정 규칙을 함께 적용할 것)</span>
      `
    },
    {
      id: 's1_doc3',
      r: 1,
      c: 13,
      title: '보관소 출납 장부 (제2구역)',
      htmlContent: `
        <table class="cipher-table">
          <tr><th>서고 구역</th><th>보관 문서 수</th><th>봉인 등급</th></tr>
          <tr><td>A동 (역사)</td><td>14권</td><td>II</td></tr>
          <tr><td>B동 (천문)</td><td>23권</td><td>V</td></tr>
          <tr><td>C동 (연금)</td><td>19권</td><td>IV</td></tr>
        </table>
        <div class="cipher-note">비밀 금고 공식: <strong>[B동 문서 수 - A동 문서 수]</strong>를 첫째 자리에, <strong>[C동 문서 수 - 11]</strong>을 둘째 자리에, <strong>[모든 봉인 등급의 합 - 5]</strong>를 셋째 자리에 입력하라.</div>
      `
    },
    {
      id: 's1_doc4',
      r: 3,
      c: 11,
      title: '알파벳 시프트 변환표 (제2구역)',
      htmlContent: `
        <table class="cipher-table">
          <tr><th>암호 문자</th><th>D</th><th>H</th><th>K</th><th>O</th><th>R</th><th>W</th></tr>
          <tr><td><strong>원문 (-3 이동)</strong></td><td>A</td><td>E</td><td>H</td><td>L</td><td>O</td><td>T</td></tr>
        </table>
        <div class="cipher-note">보관소 마스터 석문에는 암호문 <strong>" K H O S "</strong> 가 새겨져 있다. (-3 시프트 규칙으로 원문 4글자를 복원하라)</div>
      `
    },
    {
      id: 's1_doc5',
      r: 7,
      c: 1,
      title: '하층 통로 감시일지 (제3구역)',
      htmlContent: `
        • 마지막 글자 <strong>"S"</strong>는 변환표에 없으므로 알파벳 순서에서 3칸 앞선 글자를 직접 계산할 것.<br/>
        • 힌트: Q - R - S - T
      `
    },
    {
      id: 's1_doc6',
      r: 11,
      c: 1,
      title: '보관소장의 경고문 (제3구역)',
      htmlContent: `
        마스터 석문(🔐)은 <strong>4글자 영문 원문</strong>을 입력해야만 열린다. 제1·2구역에서 얻은 알파벳 시프트 표와 감시일지를 대조하라.
      `
    }
  ],
  locks: [
    {
      id: 'lock1_bronze',
      type: 'gate',
      r: 3,
      c: 8,
      name: '자물쇠 1: 청동 격벽',
      codeLength: 3,
      prompt: '제1구역의 [고대 기호-숫자 대응표]와 [청동 격벽 각인 메모]를 계산하여 3자리 숫자를 입력하세요.',
      answer: '753',
      unlockMessage: '청동 격벽이 열렸습니다! 동쪽 제2구역 서고로 진입할 수 있습니다.'
    },
    {
      id: 'lock2_vault',
      type: 'vault',
      r: 7,
      c: 9,
      name: '자물쇠 2: 서고 비밀 금고',
      codeLength: 3,
      prompt: '제2구역의 [보관소 출납 장부] 공식을 계산하여 3자리 숫자를 입력하세요. (계산 공식의 각 결과값을 순서대로 나열)',
      answer: '986',
      unlockMessage: '비밀 금고가 열리며 제3구역 하층 통로로 내려가는 길목이 확보되었습니다!'
    },
    {
      id: 'lock3_master',
      type: 'gate',
      r: 12,
      c: 13,
      name: '자물쇠 3: 마스터 출구 석문',
      codeLength: 4,
      prompt: '암호문 "K H O S" 를 알파벳 -3 시프트 규칙으로 해독한 4글자 영단어를 입력하세요.',
      answer: 'HELP',
      unlockMessage: '마스터 석문이 열렸습니다! 바로 아래 출구(🚪)로 탈출하세요!'
    }
  ],
  clearMessage: '그림자 기록보관소의 3중 자물쇠를 모두 해독하고 탈출에 성공했습니다!'
};
