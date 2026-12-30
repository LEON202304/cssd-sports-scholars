import assert from 'node:assert';
import { inferDiscipline, resolveDiscipline, cleanDirection } from '../scripts/discipline-infer.mjs';
assert.equal(inferDiscipline({ r: '体育课程与教学论' }).code, 'pe');
assert.equal(inferDiscipline({ r: '运动训练学' }).code, 'train');
assert.equal(inferDiscipline({ r: '前交叉韧带损伤康复' }).code, 'rehab');
assert.equal(inferDiscipline({ r: '体育法学、体育权利保障' }).code, 'law');
assert.equal(inferDiscipline({ dept: '体育教育学院' }).src, 'missing'); // 只有学院名不够阈值
assert.equal(inferDiscipline({}).src, 'missing');
assert.equal(cleanDirection('户外运动教学、运动训练与户外运动学科建设'), '户外运动');
assert.equal(inferDiscipline({ r: '户外运动教学、运动训练与户外运动学科建设' }).code, 'outdoor');
assert.equal(inferDiscipline({ hon: ['某大学体育学院教师队伍（2026-05-08采集）'] }).src, 'missing');
assert.equal(inferDiscipline({ r: '体育教育训练学、运动员专项训练' }).code, 'pet');
assert.equal(resolveDiscipline({ disc: 'train', dL: '体育教育训练学' }).code, 'pet');
assert.equal(resolveDiscipline({ disc: 'train', r: '运动训练学' }).code, 'train');
console.log('discipline-infer: all tests passed');
