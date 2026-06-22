import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { InstructorLayout } from '../../layouts/SidebarLayout';
import { PageHeader, Card, Input, Select, Button, Alert, Spinner } from '../../components/common/UI';
import { instructorQuizAPI, instructorCourseAPI } from '../../services/api';

export default function AiQuizGenerator() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ topic: '', difficulty: 'MEDIUM', questionCount: 5, courseId: '', quizTitle: '', timeLimitMinutes: 30, passingScore: 60 });
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => { instructorCourseAPI.getAll().then(r => setCourses(r.data.data || [])); }, []);

  const setF = k => e => setForm(p => ({ ...p, [k]: e.target.value }));

  const generate = async () => {
    if (!form.topic.trim()) { setMsg('⚠️ Please enter a topic'); return; }
    setLoading(true); setMsg('');
    try {
      const payload = { ...form, courseId: form.courseId ? parseInt(form.courseId) : null, questionCount: parseInt(form.questionCount), timeLimitMinutes: parseInt(form.timeLimitMinutes), passingScore: parseInt(form.passingScore) };
      const r = await instructorQuizAPI.generateAI(payload);
      setMsg('✅ AI Quiz generated! Redirecting to editor...');
      setTimeout(() => navigate(`/instructor/quizzes/${r.data.data.id}/edit`), 1500);
    } catch (e) {
      setMsg('⚠️ ' + (e.response?.data?.message || 'Generation failed. Check your OpenAI API key in application.properties'));
    } finally { setLoading(false); }
  };

  return (
    <InstructorLayout>
      <PageHeader title="🤖 AI Quiz Generator" subtitle="Generate quiz questions automatically using OpenAI GPT" action={<Button variant="secondary" onClick={() => navigate('/instructor/quizzes')}>← Back</Button>} />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        <div>
          <Card>
            <h3 style={{ fontSize: 15, fontWeight: 600, color: '#f0f4ff', marginBottom: 16, fontFamily: "'Space Grotesk', sans-serif" }}>Generation Settings</h3>
            {msg && <Alert type={msg.startsWith('✅') ? 'success' : 'warning'}>{msg}</Alert>}
            <Input label="Topic *" value={form.topic} onChange={setF('topic')} placeholder="e.g. React Hooks, Python Decorators, SQL Joins..." />
            <Input label="Quiz Title (optional)" value={form.quizTitle} onChange={setF('quizTitle')} placeholder="Leave blank to auto-generate" />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <Select label="Difficulty" value={form.difficulty} onChange={setF('difficulty')} options={[{ value: 'EASY', label: 'Easy' }, { value: 'MEDIUM', label: 'Medium' }, { value: 'HARD', label: 'Hard' }]} />
              <Select label="Number of Questions" value={String(form.questionCount)} onChange={setF('questionCount')} options={[3,5,8,10,15,20].map(n => ({ value: String(n), label: `${n} Questions` }))} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <Input label="Time Limit (min)" type="number" value={form.timeLimitMinutes} onChange={setF('timeLimitMinutes')} />
              <Input label="Passing Score (%)" type="number" value={form.passingScore} onChange={setF('passingScore')} />
            </div>
            <Select label="Link to Course (optional)" value={String(form.courseId)} onChange={setF('courseId')} options={[{ value: '', label: 'None' }, ...courses.map(c => ({ value: String(c.id), label: c.title }))]} />
            <Button onClick={generate} disabled={loading} size="lg" style={{ width: '100%', justifyContent: 'center' }}>
              {loading ? '🔄 Generating with AI...' : '🤖 Generate Quiz'}
            </Button>
          </Card>
        </div>

        <Card>
          <h3 style={{ fontSize: 15, fontWeight: 600, color: '#f0f4ff', marginBottom: 16, fontFamily: "'Space Grotesk', sans-serif" }}>How it works</h3>
          {[
            { step: '1', title: 'Enter your topic', desc: 'Specify what the quiz should cover. Be specific for better results.' },
            { step: '2', title: 'Set parameters', desc: 'Choose difficulty, number of questions, and time settings.' },
            { step: '3', title: 'AI generates questions', desc: 'GPT-3.5 generates MCQs with options, correct answers, and explanations.' },
            { step: '4', title: 'Review & publish', desc: 'Edit AI-generated questions, then assign to students.' },
          ].map(s => (
            <div key={s.step} style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
              <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'rgba(108,99,255,0.2)', color: '#6c63ff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, flexShrink: 0 }}>{s.step}</div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#f0f4ff', marginBottom: 3 }}>{s.title}</div>
                <div style={{ fontSize: 12, color: '#8892a4', lineHeight: 1.5 }}>{s.desc}</div>
              </div>
            </div>
          ))}
          <div style={{ padding: 12, background: '#252d3d', borderRadius: 8, marginTop: 8, fontSize: 12, color: '#8892a4', lineHeight: 1.6 }}>
            <span style={{ color: '#f59e0b', fontWeight: 600 }}>⚠️ Note:</span> Requires a valid OpenAI API key in <code style={{ background: '#3a4460', padding: '1px 6px', borderRadius: 4 }}>application.properties</code>
          </div>
        </Card>
      </div>
    </InstructorLayout>
  );
}
