import './globals.css';
import type { Metadata } from 'next';
import React from 'react';

export const metadata: Metadata = {
  title: 'AI 内容创作者选题到初稿助手',
  description: '输入主题后快速生成标题、提纲、初稿和摘要的最小可用写作助手。',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
