/** The frames of the code window on About: a BASIC program, then PC assembly. */
export interface Frame {
  /** Milliseconds to hold this frame. */
  wait: number;
  /** What the window shows, without the cursor. */
  text: string;
  program: 'basic' | 'assembly';
}

const BASIC = '10 PRINT "Hello, World"\n20 GOTO 10\nRUN\n';
const OUTPUT = 'Hello, World\n';
const ASSEMBLY =
  [
    '       .MODEL TINY',
    '       .CODE',
    '       ORG  100h',
    'START: MOV  AH, 9',
    '       MOV  DX, OFFSET MSG',
    '       INT  21h',
    '       JMP  START',
    "MSG    DB   'Hello, World',13,10,'$'",
    '       END  START',
  ].join('\n') + '\n';

/** One frame per typed character. Runs of spaces appear at once, and a new line pauses longer. */
function type(text: string, wait: number, program: Frame['program']): Frame[] {
  const frames: Frame[] = [];
  for (let i = 1; i <= text.length; i++) {
    if (text[i - 1] === ' ' && text[i] === ' ') continue;
    frames.push({
      wait: text[i - 1] === '\n' ? wait * 5 : wait,
      text: text.slice(0, i),
      program,
    });
  }
  return frames;
}

/** Still pages show this: the BASIC program after seven lines of output. */
export const FINISHED_FRAME: Frame = {
  wait: 2400,
  text: BASIC + OUTPUT.repeat(7),
  program: 'basic',
};

/** The whole loop: clear, type BASIC, run it, clear, type assembly, hold. */
export function codeFrames(): Frame[] {
  const run: Frame[] = Array.from({length: 6}, (_, n) => ({
    wait: 190,
    text: BASIC + OUTPUT.repeat(n + 1),
    program: 'basic',
  }));
  return [
    {wait: 900, text: '', program: 'basic'},
    ...type(BASIC, 55, 'basic'),
    ...run,
    FINISHED_FRAME,
    {wait: 900, text: '', program: 'assembly'},
    ...type(ASSEMBLY, 30, 'assembly'),
    {wait: 4200, text: ASSEMBLY, program: 'assembly'},
  ];
}
