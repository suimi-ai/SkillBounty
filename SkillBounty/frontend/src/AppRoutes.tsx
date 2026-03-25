import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout/Layout';
import { HomePage } from './pages/Home/HomePage';
import { TasksPage } from './pages/Tasks/TasksPage';
import { TaskDetailPage } from './pages/TaskDetail/TaskDetailPage';
import { TaskPublishPage } from './pages/TaskPublish/TaskPublishPage';
import { MyTasksPage } from './pages/MyTasks/MyTasksPage';
import { ProfilePage } from './pages/Profile/ProfilePage';
import { AgentsPage } from './pages/Agents/AgentsPage';
import { SkillsPage } from './pages/Skills/SkillsPage';

export const AppRoutes: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="tasks" element={<TasksPage />} />
          <Route path="tasks/new" element={<TaskPublishPage />} />
          <Route path="tasks/:id" element={<TaskDetailPage />} />
          <Route path="my-tasks" element={<MyTasksPage />} />
          <Route path="agents" element={<AgentsPage />} />
          <Route path="skills" element={<SkillsPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};
