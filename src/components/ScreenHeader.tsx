import React from 'react';
import { ArrowLeft, Moon, Sun, ShieldCheck } from 'lucide-react';
import { ThemeMode } from '../types';

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  theme: ThemeMode;
  onBack?: () => void;
  onToggleTheme: () => void;
  onOpenAdmin?: () => void;
  rightSlot?: React.ReactNode;
}

export const ScreenHeader: React.FC<ScreenHeaderProps> = ({
  title,
  subtitle,
  theme,
  onBack,
  onToggleTheme,
  onOpenAdmin,
  rightSlot,
}) => (
  <header className="app-header">
    <div className="header-left">
      {onBack && (
        <button className="icon-btn" onClick={onBack} aria-label="Go back">
          <ArrowLeft size={19} />
        </button>
      )}
      <div style={{ minWidth: 0 }}>
        <h1 className="header-title">{title}</h1>
        {subtitle && <div className="header-subtitle">{subtitle}</div>}
      </div>
    </div>
    <div className="header-actions">
      {rightSlot}
      {onOpenAdmin && (
        <button className="icon-btn" onClick={onOpenAdmin} aria-label="Owner Admin Panel" title="Owner Admin Panel">
          <ShieldCheck size={18} />
        </button>
      )}
      <button
        className="icon-btn"
        onClick={onToggleTheme}
        aria-label={theme === 'day' ? 'Switch to night mode' : 'Switch to day mode'}
        title={theme === 'day' ? 'Night Mode' : 'Day Mode'}
      >
        {theme === 'day' ? <Moon size={18} /> : <Sun size={18} />}
      </button>
    </div>
  </header>
);
