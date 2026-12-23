import {describe, expect, it} from 'vitest';
import {codeFrames, FINISHED_FRAME} from './code-window';

describe('codeFrames', () => {
  const frames = codeFrames();
  const basic = frames.filter(frame => frame.program === 'basic');
  const assembly = frames.filter(frame => frame.program === 'assembly');

  it('lasts between 14 and 18 seconds', () => {
    const total = frames.reduce((sum, frame) => sum + frame.wait, 0);
    expect(total).toBeGreaterThanOrEqual(14000);
    expect(total).toBeLessThanOrEqual(18000);
  });

  it('types the BASIC program, then runs it', () => {
    const longest = basic.at(-1)?.text ?? '';
    expect(longest).toContain('10 PRINT "Hello, World"');
    expect(longest).toContain('20 GOTO 10');
    expect(longest.match(/^Hello, World$/gm)).toHaveLength(7);
  });

  it('then types the assembly program', () => {
    expect(frames.indexOf(assembly[0])).toBeGreaterThan(
      frames.indexOf(basic.at(-1)!),
    );
    expect(assembly.at(-1)?.text).toContain("DB   'Hello, World',13,10,'$'");
  });

  it('clears the window before each program', () => {
    expect(basic[0].text).toBe('');
    expect(assembly[0].text).toBe('');
  });

  it('types forward one step at a time', () => {
    for (let i = 1; i < basic.length; i++) {
      expect(basic[i].text.startsWith(basic[i - 1].text)).toBe(true);
      expect(basic[i].text.length).toBeGreaterThan(basic[i - 1].text.length);
    }
  });
});

describe('FINISHED_FRAME', () => {
  it('is the BASIC program with seven lines of output', () => {
    expect(FINISHED_FRAME.program).toBe('basic');
    expect(FINISHED_FRAME.text).toBe(
      '10 PRINT "Hello, World"\n20 GOTO 10\nRUN\n' + 'Hello, World\n'.repeat(7),
    );
  });
});
