import React from 'react';
import { useApp } from '../context/AppContext';
import { Select } from './ui/Select';

export const BotProjectSelector: React.FC = () => {
  const { isBotApiConnected, botConfigPages, selectedBotProjectId, selectBotProject } = useApp();
  const projects = [...new Map(botConfigPages.map((page) => [page.projectId, page])).values()];

  if (!isBotApiConnected || projects.length === 0) return null;

  return (
    <div className="max-w-md rounded-2xl border border-white/70 bg-white/45 p-4">
      <Select
        label="صفحه اینستاگرام برای پیکربندی"
        value={selectedBotProjectId}
        onChange={(event) => void selectBotProject(event.target.value)}
        options={projects.map((page) => ({
          value: page.projectId,
          label: `${page.projectName}${page.instagramAccountId ? ` (@${page.instagramAccountId})` : ''}`,
        }))}
        helperText="اطلاعات و محصولات فقط برای همین صفحه در پاسخ‌های دستیار استفاده می‌شوند."
      />
    </div>
  );
};
