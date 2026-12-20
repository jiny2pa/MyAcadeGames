window.MAZE_STAGES['stage04'] = {
  id: 'stage04',
  title: '4층: 머스그레이브 의식문과 킬러 수도쿠',
  difficulty: '중급',
  visionRadius: 2,
  persistentFog: true,
  description: '지나간 통로가 어둠 속으로 가려지는 시야 재암전 모드 + 킬러 수도쿠 합계 추리가 결합된 최고난도 층입니다.',
  grid: [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,2,0,0,0,1,4,0,0,0,1,0,0,0,0,4,1],
    [1,0,1,1,0,1,0,1,1,0,1,0,1,1,1,0,1],
    [1,0,1,4,0,0,0,1,0,0,6,0,1,4,0,0,1],
    [1,0,1,1,1,1,0,1,0,1,1,1,1,1,1,0,1],
    [1,0,0,0,0,0,0,1,0,0,1,0,0,0,1,0,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,0,1,0,1],
    [1,4,0,0,0,0,0,0,0,0,0,0,6,0,0,0,1],
    [1,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,0,0,0,1,0,0,0,0,0,0,0,0,0,1,0,1],
    [1,1,1,0,1,0,1,1,1,1,1,1,1,0,1,0,1],
    [1,4,0,0,0,0,1,0,0,0,0,0,1,0,0,0,1],
    [1,0,1,1,1,1,1,0,1,1,1,0,1,1,1,0,1],
    [1,0,0,0,0,0,0,0,1,4,0,0,0,0,1,0,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,0,1,6,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,1,3,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
  ],
  clues: [
    {
      id: 's4_doc1',
      r: 3,
      c: 3,
      title: '머스그레이브 가문의 의식문 (제1구역)',
      htmlContent: `
        "느릅나무 그림자 끝에서 <strong>북쪽으로 10걸음</strong>, <strong>동쪽으로 5걸음</strong>, <strong>남쪽으로 2걸음</strong>, <strong>서쪽으로 2걸음</strong> 나아가라."
      `
    },
    {
      id: 's4_doc2',
      r: 1,
      c: 6,
      title: '의식문 좌표 변환표 (제1구역)',
      htmlContent: `
        기준점 원점 <strong>(0, 0)</strong>에서 출발할 때:<br/>
        • 최종 <strong>동-서(X) 좌표</strong>를 첫째 자리에,<br/>
        • 최종 <strong>남-북(Y) 좌표</strong>를 둘째 자리에,<br/>
        • <strong>총 이동한 걸음 수의 일의 자리</strong>를 셋째 자리에 입력하라.
      `
    },
    {
      id: 's4_doc3',
      r: 1,
      c: 15,
      title: '4×4 킬러 수도쿠 금고판 (제2구역)',
      htmlContent: `
        규칙: 가로·세로·2×2 각 구역에 <strong>1, 2, 3, 4</strong>가 한 번씩 들어간다.
        <table class="cipher-table" style="font-family:monospace;">
          <tr><td><strong>A</strong></td><td>3</td><td style="border-left:2px solid #f59e0b;">2</td><td><strong>B</strong></td></tr>
          <tr><td>4</td><td><strong>C</strong></td><td style="border-left:2px solid #f59e0b;">1</td><td>3</td></tr>
          <tr style="border-top:2px solid #f59e0b;"><td>3</td><td>1</td><td style="border-left:2px solid #f59e0b;"><strong>D</strong></td><td>2</td></tr>
          <tr><td>2</td><td>4</td><td style="border-left:2px solid #f59e0b;">3</td><td>1</td></tr>
        </table>
        <div class="cipher-note">킬러 합계 조건: <strong>A + C = 3</strong> 이며, <strong>B + D = 8</strong> 이다.</div>
      `
    },
    {
      id: 's4_doc4',
      r: 3,
      c: 13,
      title: '킬러 금고 입력 순서 (제2구역)',
      htmlContent: `
        추론한 네 알파벳 값을 <strong>[ A - B - C - D ]</strong> 순서대로 4자리 금고에 입력하라.
      `
    },
    {
      id: 's4_doc5',
      r: 7,
      c: 1,
      title: '지하 수로 압력계 기록 (중앙 구역)',
      htmlContent: `
        <table class="cipher-table">
          <tr><th>밸브</th><th>기준 압력</th><th>누수 보정</th></tr>
          <tr><td>적색 밸브</td><td>48 bar</td><td>÷ 6</td></tr>
          <tr><td>청색 밸브</td><td>35 bar</td><td>- 26</td></tr>
          <tr><td>황색 밸브</td><td>19 bar</td><td>- 14</td></tr>
        </table>
      `
    },
    {
      id: 's4_doc6',
      r: 11,
      c: 1,
      title: '최종 수문 개방 공식 (남서 구역)',
      htmlContent: `
        최종 석문 암호(3자리): <strong>[적색 보정값] — [청색 보정값] — [황색 보정값]</strong> 순서로 입력하라.
      `
    },
    {
      id: 's4_doc7',
      r: 13,
      c: 9,
      title: '시계탑 최하층 각인 (남동 구역)',
      htmlContent: `
        검산 힌트: 세 밸브 보정값의 총합은 <strong>22</strong>이다.
      `
    }
  ],
  locks: [
    {
      id: 's4_lock1',
      type: 'gate',
      r: 3,
      c: 10,
      name: '자물쇠 1: 의식문 격벽',
      codeLength: 3,
      prompt: '[머스그레이브 가문의 의식문]과 [좌표 변환표]를 계산해 3자리 숫자를 입력하세요.',
      answer: '389',
      unlockMessage: '의식문 격벽이 열렸습니다! 북동쪽 킬러 수도쿠 금고 구역으로 이동하세요.'
    },
    {
      id: 's4_lock2',
      type: 'vault',
      r: 7,
      c: 12,
      name: '자물쇠 2: 4×4 킬러 수도쿠 금고',
      codeLength: 4,
      prompt: '[4×4 킬러 수도쿠 금고판]의 A, B, C, D 값을 추론해 4자리 숫자를 입력하세요.',
      answer: '1424',
      unlockMessage: '킬러 수도쿠 금고가 열렸습니다! 하층 수로 밸브 구역으로 내려가세요.'
    },
    {
      id: 's4_lock3',
      type: 'gate',
      r: 14,
      c: 15,
      name: '자물쇠 3: 지하 수문 최종 석문',
      codeLength: 3,
      prompt: '[지하 수로 압력계 기록]의 세 보정값을 순서대로 조합한 3자리 숫자를 입력하세요.',
      answer: '895',
      unlockMessage: '지하 수문이 열렸습니다! 아래쪽 출구(🚪)로 탈출하세요!'
    }
  ],
  clearMessage: '시야가 사라지는 어둠 속에서 의식문과 킬러 수도쿠까지 모두 돌파하고 4층을 완벽히 탈출했습니다!'
};
