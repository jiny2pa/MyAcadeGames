window.MAZE_STAGES['stage03'] = {
  id: 'stage03',
  title: '3층: 춤추는 인형과 6×6 수도쿠 서고',
  difficulty: '중급',
  visionRadius: 2,
  persistentFog: false,
  description: '셜록 홈즈의 [춤추는 인형] 치환 암호와 [조각난 6×6 미니 수도쿠]가 결합된 3층 비밀 서고입니다. 세 구역의 석판 조각을 모두 모아 3중 자물쇠를 돌파하세요.',
  grid: [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,2,0,0,0,1,4,0,0,0,1,0,0,0,0,4,1],
    [1,0,1,1,0,1,0,1,1,0,1,0,1,1,1,0,1],
    [1,0,1,4,0,0,0,1,0,0,6,0,1,4,0,0,1],
    [1,0,1,1,1,1,0,1,0,1,1,1,1,1,1,0,1],
    [1,0,0,0,0,0,0,1,0,0,1,0,0,4,1,0,1],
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
      id: 's3_doc1',
      r: 3,
      c: 3,
      title: '춤추는 인형 자세 대응표 (제1구역)',
      htmlContent: `
        <table class="cipher-table">
          <tr><th>인형 자세</th><th>🙆 (만세)</th><th>💁 (한손)</th><th>🙋 (깃발)</th><th>🏃 (달림)</th><th>🧘 (정좌)</th></tr>
          <tr><td><strong>숫자</strong></td><td>7</td><td>2</td><td>9</td><td>3</td><td>5</td></tr>
        </table>
        <div class="cipher-note">※ 단, <strong>깃발을 든 인형(🙋)</strong>이 세 번째 자리에 오면 숫자에서 <strong>-1</strong>을 뺀다.</div>
      `
    },
    {
      id: 's3_doc2',
      r: 1,
      c: 6,
      title: '서고 입구 벽면 낙서 (제1구역)',
      htmlContent: `
        청동 격벽 위에 세 명의 춤추는 인형이 새겨져 있다:<br/>
        <strong>[ 🙆 ] — [ 🏃 ] — [ 🙋 ]</strong>
      `
    },
    {
      id: 's3_doc3',
      r: 1,
      c: 15,
      title: '6×6 미니 수도쿠 석판 본판 (제2구역)',
      htmlContent: `
        규칙: 각 가로줄, 세로줄, <strong>2×3 굵은 박스(상단 2행, 중단 2행, 하단 2행)</strong>에 <strong>1~6</strong>이 중복 없이 들어간다.
        <table class="cipher-table" style="font-family:monospace;">
          <tr><td>1</td><td><strong>[☀]</strong></td><td>3</td><td style="border-left:2px solid #f59e0b;">4</td><td>5</td><td>6</td></tr>
          <tr><td>4</td><td>5</td><td>6</td><td style="border-left:2px solid #f59e0b;">1</td><td>2</td><td>3</td></tr>
          <tr style="border-top:2px solid #f59e0b;"><td>2</td><td>3</td><td>1</td><td style="border-left:2px solid #f59e0b;"><strong>[☽]</strong></td><td>6</td><td>4</td></tr>
          <tr><td>5</td><td>6</td><td>4</td><td style="border-left:2px solid #f59e0b;">2</td><td>3</td><td>1</td></tr>
          <tr style="border-top:2px solid #f59e0b;"><td>3</td><td>1</td><td>2</td><td style="border-left:2px solid #f59e0b;">6</td><td>4</td><td><strong>[★]</strong></td></tr>
          <tr><td>6</td><td>4</td><td>5</td><td style="border-left:2px solid #f59e0b;">3</td><td>1</td><td>2</td></tr>
        </table>
      `
    },
    {
      id: 's3_doc4',
      r: 3,
      c: 13,
      title: '수도쿠 금고 추출 규칙 (제2구역)',
      htmlContent: `
        6×6 수도쿠를 완성한 뒤 다음 기호 위치의 숫자를 순서대로 조합하라:<br/>
        <strong>[ ☀ ] — [ ☽ ] — [ ★ ] — [ ☀ + ★ ]</strong>
      `
    },
    {
      id: 's3_doc5',
      r: 5,
      c: 13,
      title: '서고 필사본 여백 메모 (제2구역)',
      htmlContent: `
        검산 힌트: 수도쿠에서 <strong>☀ + ☽ + ★</strong> 의 합은 <strong>12</strong>이다.
      `
    },
    {
      id: 's3_doc6',
      r: 7,
      c: 1,
      title: '제3구역 마방진 비문 (중앙 구역)',
      htmlContent: `
        최종 석문 암호(3자리):<br/>
        • 첫째 자리: 1번 격벽 암호의 마지막 숫자(8) ÷ 4<br/>
        • 둘째 자리: 2번 금고 암호의 네 숫자 중 가장 큰 수<br/>
        • 셋째 자리: 6×6 수도쿠의 한 줄 총합(21) - 17
      `
    },
    {
      id: 's3_doc7',
      r: 11,
      c: 1,
      title: '홈즈의 최종 추리 노트 (남서 구역)',
      htmlContent: `
        마방진 비문의 세 조건을 차례로 계산하면 3자리 탈출 코드가 완성된다.
      `
    },
    {
      id: 's3_doc8',
      r: 13,
      c: 9,
      title: '최하층 문지기 각인 (남동 구역)',
      htmlContent: `
        검산 힌트: 최종 석문 3자리 숫자의 각 자릿수 합은 <strong>13</strong>이다.
      `
    }
  ],
  locks: [
    {
      id: 's3_lock1',
      type: 'gate',
      r: 3,
      c: 10,
      name: '자물쇠 1: 춤추는 인형 격벽',
      codeLength: 3,
      prompt: '[춤추는 인형 자세 대응표]와 [벽면 낙서]를 해독하여 3자리 숫자를 입력하세요.',
      answer: '738',
      unlockMessage: '춤추는 인형 격벽이 열렸습니다! 북동쪽 6×6 수도쿠 서고로 진입하세요.'
    },
    {
      id: 's3_lock2',
      type: 'vault',
      r: 7,
      c: 12,
      name: '자물쇠 2: 6×6 미니 수도쿠 금고',
      codeLength: 4,
      prompt: '6×6 수도쿠 빈칸(☀, ☽, ★)을 추론해 [ ☀ - ☽ - ★ - (☀+★) ] 순서의 4자리 숫자를 입력하세요.',
      answer: '2557',
      unlockMessage: '수도쿠 금고가 열렸습니다! 제3구역 하층 통로로 내려가 최종 석문을 해독하세요.'
    },
    {
      id: 's3_lock3',
      type: 'gate',
      r: 14,
      c: 15,
      name: '자물쇠 3: 베이커가 마스터 석문',
      codeLength: 3,
      prompt: '[제3구역 마방진 비문]의 세 계산 결과를 순서대로 조합한 3자리 숫자를 입력하세요.',
      answer: '274',
      unlockMessage: '최종 석문이 열렸습니다! 바로 아래 출구(🚪)로 탈출하세요!'
    }
  ],
  clearMessage: '춤추는 인형 암호와 6×6 미니 수도쿠 금고까지 완벽히 해독하고 3층을 정복했습니다!'
};
