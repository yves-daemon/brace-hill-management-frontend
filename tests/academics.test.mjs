import test from 'node:test';
import assert from 'node:assert/strict';
import {
    competitionRank,
    curriculumSubjects,
    gradeFor,
    gradeConfiguration,
    groupAssessments,
    juniorHighSubjects,
    ordinal,
    primarySubjects,
    reportSummary,
    scoreFor,
    suggestedPromotion,
    validGradeConfiguration,
    workbookGrade,
    workbookScoring
} from '../src/features/academics/model.js';

test('class curriculum uses explicit subject selections including empty lists', () => {
    const records = {
        classrooms: [{ name: 'Primary 1', subjectIds: ['math', 'art'] }, { name: 'Nursery 1', subjectIds: [] }],
        subjectCatalog: [{ id: 'math', name: 'Mathematics', status: 'Active' }, { id: 'art', name: 'Art', status: 'Inactive' }]
    };
    const expected = curriculumSubjects(records, 'Primary 1', 'Term 1');
    assert.deepEqual(expected, ['Mathematics']);
    assert.deepEqual(curriculumSubjects(records, 'Nursery 1', 'Term 1'), []);
    assert.deepEqual(curriculumSubjects(records, 'Primary 2', 'Term 1'), primarySubjects);
    assert.equal(reportSummary([{ class: 'Primary 1', subject: 'Mathematics' }], undefined, expected).complete, true);
});

test('saved thresholds apply to provisional marks and retain approved report grades', () => {
    const primaryReport = gradeConfiguration('primaryReport');
    primaryReport.minimums[0] = 85;
    assert.equal(validGradeConfiguration(primaryReport), true);
    assert.equal(validGradeConfiguration({ ...primaryReport, floor: 60 }), false);

    const row = mark(82);
    const configuration = { primaryReport };
    const finalReportGrade = workbookGrade(row, true);
    assert.equal(workbookGrade(row, true, configuration).grade, 'P');
    assert.equal(
        workbookGrade({ ...row, status: 'Finalized', finalReportGrade }, true, configuration).grade,
        'A'
    );
});

const mark = (total, className = 'Basic 4') => ({
    class: className,
    assessment: total * 0.6,
    exam: total,
    scoring: workbookScoring
});

test('classwork and exams each contribute 50 marks and legacy totals are preserved', () => {
    assert.deepEqual(scoreFor({ assessment: 48, exam: 70, scoring: workbookScoring }), {
        classScore: 40,
        examScore: 35,
        total: 75
    });
    assert.equal(gradeFor({ assessment: 36, exam: 52 }), '88 / 100 · A');
    assert.equal(gradeFor({ ...mark(80), finalGrade: 'Approved result' }), 'Approved result');
});

test('primary assessments and reports apply their respective workbook thresholds', () => {
    assert.equal(workbookGrade(mark(76)).grade, 'P');
    assert.equal(workbookGrade(mark(84)).grade, 'A');
    assert.equal(workbookGrade(mark(72), true).grade, 'AP');
    assert.equal(workbookGrade(mark(84), true).interpretation, 'Advanced');
    assert.equal(workbookGrade(mark(55), true).grade, undefined);
    assert.equal(workbookGrade(mark(45), true).grade, 'E');
});

test('junior high uses numeric grades and four core plus two best elective grades', () => {
    assert.equal(workbookGrade(mark(56, 'JHS 1'), true).grade, '5');
    assert.equal(workbookGrade(mark(34.5, 'Basic 7')).grade, undefined);
    const totals = [90, 80, 70, 60, 90, 80, 70, 60, 55, 49];
    const rows = juniorHighSubjects.map((subject, index) => ({
        ...mark(totals[index], 'Basic 7'),
        subject
    }));
    assert.equal(reportSummary(rows).aggregate, 13);
    assert.equal(reportSummary(rows.slice(0, 9)).aggregate, undefined);
});

test('class and term group report rows and ties share the same competition rank', () => {
    const base = { studentId: 'STU-1', name: 'Test Student', class: 'Basic 1', term: 'Term 3' };
    assert.equal(
        groupAssessments([base, { ...base, subject: 'Math' }, { ...base, class: 'Basic 4' }]).size,
        2
    );
    assert.equal(ordinal(competitionRank(80, [90, 80, 80, 70])), '2nd');
    assert.equal(ordinal(competitionRank(70, [90, 80, 80, 70])), '4th');
    assert.equal(ordinal(12), '12th');
});

test('promotion requires a complete report and a workbook promotion rule for the term', () => {
    const rows = primarySubjects.map((subject) => ({ ...mark(80), subject }));
    const summary = reportSummary(rows);
    assert.equal(summary.total, 720);
    assert.equal(suggestedPromotion('Basic 4', '2025 / 26 · Term 3', summary), 'Basic 5');
    assert.equal(suggestedPromotion('Basic 4', 'Term 2', summary), '');
    assert.equal(suggestedPromotion('Basic 4', 'Term 3', reportSummary(rows.slice(1))), '');
});
