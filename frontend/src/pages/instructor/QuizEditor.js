import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { InstructorLayout } from '../../layouts/SidebarLayout';
import { PageHeader, Card, Input, Textarea, Select, Button, Alert, Spinner } from '../../components/common/UI';
import { instructorQuizAPI, instructorCourseAPI } from '../../services/api';

const EMPTY_Q = { questionText: '', questionType: 'MCQ', optionA: '', optionB: '', optionC: '', optionD: '', correctAnswer: 'A', explanation: '', marks: 1 };

export default function QuizEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;
  const [form, setForm] = useState({ title: '', description: '', timeLimitMinutes: 30, passingScore: 60, maxAttempts: 3, difficultyLevel: 'MEDIUM', isPublished: false, courseId: '' });
  const [questions, setQuestions] = useState([{ ...EMPTY_Q }]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(isEdit);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    instructorCourseAPI.getAll().then(r => setCourses(r.data.data || []));
    if (isEdit) {
      instructorQuizAPI.getById(id).then(r => {
        const q = r.data.data;
        setForm({ title: q.title || '', description: q.description || '', timeLimitMinutes: q.timeLimitMinutes || 30, passingScore: q.passingScore || 60, maxAttempts: q.maxAttempts || 3, difficultyLevel: q.difficultyLevel || 'MEDIUM', isPublished: q.isPublished || false, courseId: q.courseId || '' });
        setQuestions(q.questions?.length ? q.questions.map(x => ({ ...EMPTY_Q, ...x })) : [{ ...EMPTY_Q }]);
      }).finally(() => setLoading(false));
    }
  }, [id, isEdit]);

  const setF = k => e => setForm(p => ({ ...p, [k]: e.target ? e.target.value : e }));
  const setQ = (i, k, v) => setQuestions(qs => qs.map((q, qi) => qi === i ? { ...q, [k]: v } : q));
  const addQuestion = () => setQuestions(q => [...q, { ...EMPTY_Q }]);
  const removeQuestion = (i) => setQuestions(q => q.filter((_, qi) => qi !== i));

  const save = async () => {
    const payload = { ...form, courseId: form.courseId ? parseInt(form.courseId) : null, timeLimitMinutes: parseInt(form.timeLimitMinutes), passingScore: parseInt(form.passingScore), maxAttempts: parseInt(form.maxAttempts), questions };
    try {
      if (isEdit) { await instructorQuizAPI.update(id, payload); setMsg('✅ Quiz updated!'); }
      else { await instructorQuizAPI.create(payload); setMsg('✅ Quiz created!'); setTimeout(() => navigate('/instructor/quizzes'), 1500); }
      setTimeout(() => setMsg(''), 3000);
    } catch (e) { setMsg('⚠️ ' + (e.response?.data?.message || 'Save failed')); }
  };

  if (loading) return <InstructorLayout><Spinner /></InstructorLayout>;

  return (
    <InstructorLayout>
      <PageHeader title={isEdit ? 'Edit Quiz' : 'Create Quiz'} action={<Button variant="secondary" onClick={() => navigate('/instructor/quizzes')}>← Back</Button>} />
      {msg && <Alert type={msg.startsWith('✅') ? 'success' : 'warning'}>{msg}</Alert>}

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 20 }}>
        <div>
          <Card style={{ marginBottom: 16 }}>
            <h3 style={{ fontSize: 15, fontWeight: 600, color: '#f0f4ff', marginBottom: 16, fontFamily: "'Space Grotesk', sans-serif" }}>Quiz Details</h3>
            <Input label="Quiz Title *" value={form.title} onChange={setF('title')} placeholder="e.g. React Fundamentals Quiz" />
            <Textarea label="Description" value={form.description} onChange={setF('description')} placeholder="What is this quiz about?" rows={2} />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <Input label="Time Limit (minutes)" type="number" value={form.timeLimitMinutes} onChange={setF('timeLimitMinutes')} />
              <Input label="Passing Score (%)" type="number" value={form.passingScore} onChange={setF('passingScore')} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <Input label="Max Attempts" type="number" value={form.maxAttempts} onChange={setF('maxAttempts')} />
              <Select label="Difficulty" value={form.difficultyLevel} onChange={setF('difficultyLevel')} options={[{ value: 'EASY', label: 'Easy' }, { value: 'MEDIUM', label: 'Medium' }, { value: 'HARD', label: 'Hard' }]} />
            </div>
            <Select label="Assign to Course (optional)" value={String(form.courseId || '')} onChange={setF('courseId')} options={[{ value: '', label: 'None' }, ...courses.map(c => ({ value: String(c.id), label: c.title }))]} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
              <input type="checkbox" id="pub" checked={form.isPublished} onChange={e => setForm(p => ({ ...p, isPublished: e.target.checked }))} style={{ width: 16, height: 16 }} />
              <label htmlFor="pub" style={{ fontSize: 14, color: '#f0f4ff', cursor: 'pointer' }}>Publish quiz</label>
            </div>
          </Card>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h3 style={{ fontSize: 15, fontWeight: 600, color: '#f0f4ff', fontFamily: "'Space Grotesk', sans-serif" }}>Questions ({questions.length})</h3>
            <Button size="sm" onClick={addQuestion}>+ Add Question</Button>
          </div>

          {questions.map((q, i) => (
            <Card key={i} style={{ marginBottom: 12, border: '1px solid #3a4460' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: '#6c63ff' }}>Q{i + 1}</span>
                {questions.length > 1 && <Button size="sm" variant="danger" onClick={() => removeQuestion(i)}>Remove</Button>}
              </div>
              <Textarea label="Question Text *" value={q.questionText} onChange={e => setQ(i, 'questionText', e.target.value)} placeholder="Enter your question here..." rows={2} />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <Input label="Option A" value={q.optionA} onChange={e => setQ(i, 'optionA', e.target.value)} placeholder="Option A" />
                <Input label="Option B" value={q.optionB} onChange={e => setQ(i, 'optionB', e.target.value)} placeholder="Option B" />
                <Input label="Option C" value={q.optionC} onChange={e => setQ(i, 'optionC', e.target.value)} placeholder="Option C" />
                <Input label="Option D" value={q.optionD} onChange={e => setQ(i, 'optionD', e.target.value)} placeholder="Option D" />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <Select label="Correct Answer" value={q.correctAnswer} onChange={e => setQ(i, 'correctAnswer', e.target.value)} options={['A','B','C','D'].map(o => ({ value: o, label: `Option ${o}` }))} />
                <Input label="Marks" type="number" value={q.marks} onChange={e => setQ(i, 'marks', parseInt(e.target.value) || 1)} />
              </div>
              <Input label="Explanation (optional)" value={q.explanation} onChange={e => setQ(i, 'explanation', e.target.value)} placeholder="Explain the correct answer" />
            </Card>
          ))}

          <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
            <Button onClick={save}>{isEdit ? 'Update Quiz' : 'Create Quiz'}</Button>
            <Button variant="secondary" onClick={() => navigate('/instructor/quizzes')}>Cancel</Button>
          </div>
        </div>

        <Card style={{ height: 'fit-content' }}>
          <h3 style={{ fontSize: 14, fontWeight: 600, color: '#f0f4ff', marginBottom: 12 }}>📋 Summary</h3>
          {[{ l: 'Questions', v: questions.length }, { l: 'Time Limit', v: `${form.timeLimitMinutes} min` }, { l: 'Pass Score', v: `${form.passingScore}%` }, { l: 'Max Attempts', v: form.maxAttempts }, { l: 'Total Marks', v: questions.reduce((a, q) => a + (parseInt(q.marks) || 1), 0) }].map(s => (
            <div key={s.l} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #2a3349', fontSize: 13 }}>
              <span style={{ color: '#8892a4' }}>{s.l}</span>
              <span style={{ color: '#f0f4ff', fontWeight: 600 }}>{s.v}</span>
            </div>
          ))}
        </Card>
      </div>
    </InstructorLayout>
  );
}
