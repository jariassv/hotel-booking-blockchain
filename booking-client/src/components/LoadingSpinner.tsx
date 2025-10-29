'use client';

import { cn } from '@/lib/utils';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'default' | 'dots' | 'pulse' | 'bounce';
  text?: string;
  className?: string;
}

export function LoadingSpinner({ 
  size = 'md', 
  variant = 'default', 
  text,
  className 
}: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-8 w-8',
    lg: 'h-12 w-12',
    xl: 'h-16 w-16'
  };

  const textSizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
    xl: 'text-xl'
  };

  const renderSpinner = () => {
    switch (variant) {
      case 'dots':
        return (
          <div className="flex space-x-1">
            <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
            <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
            <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"></div>
          </div>
        );
      
      case 'pulse':
        return (
          <div className="relative">
            <div className={cn(
              "rounded-full bg-blue-600 animate-pulse",
              sizeClasses[size]
            )}></div>
            <div className={cn(
              "absolute inset-0 rounded-full bg-blue-600 animate-ping",
              sizeClasses[size]
            )}></div>
          </div>
        );
      
      case 'bounce':
        return (
          <div className={cn(
            "rounded-full bg-gradient-to-r from-blue-600 to-purple-600 animate-bounce",
            sizeClasses[size]
          )}></div>
        );
      
      default:
        return (
          <div className={cn(
            "animate-spin rounded-full border-2 border-blue-200 border-t-blue-600",
            sizeClasses[size]
          )}></div>
        );
    }
  };

  return (
    <div className={cn("flex flex-col items-center justify-center space-y-2", className)}>
      {renderSpinner()}
      {text && (
        <p className={cn(
          "text-slate-600 dark:text-slate-400 font-medium",
          textSizeClasses[size]
        )}>
          {text}
        </p>
      )}
    </div>
  );
}

// Componente de loading para secciones específicas
export function SectionLoading({ 
  title = "Cargando...", 
  description,
  variant = 'default' 
}: {
  title?: string;
  description?: string;
  variant?: 'default' | 'minimal' | 'detailed';
}) {
  if (variant === 'minimal') {
    return (
      <div className="flex items-center justify-center py-8">
        <LoadingSpinner size="md" text={title} />
      </div>
    );
  }

  if (variant === 'detailed') {
    return (
      <div className="text-center py-12">
        <div className="relative mb-6">
          <LoadingSpinner size="xl" variant="pulse" />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
          </div>
        </div>
        <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">
          {title}
        </h3>
        {description && (
          <p className="text-slate-600 dark:text-slate-400 max-w-md mx-auto">
            {description}
          </p>
        )}
        <div className="mt-4 flex justify-center space-x-2 text-xs text-slate-400">
          <div className="animate-pulse">🔗</div>
          <div className="animate-pulse">⛓️</div>
          <div className="animate-pulse">🔗</div>
        </div>
      </div>
    );
  }

  return (
    <div className="text-center py-12">
      <LoadingSpinner size="lg" text={title} />
      {description && (
        <p className="text-slate-600 dark:text-slate-400 mt-4 max-w-md mx-auto">
          {description}
        </p>
      )}
    </div>
  );
}

// Componente de loading para cards
export function CardLoading({ 
  count = 3,
  className 
}: {
  count?: number;
  className?: string;
}) {
  return (
    <div className={cn("grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6", className)}>
      {Array.from({ length: count }).map((_, index) => (
        <div 
          key={index}
          className="bg-white dark:bg-slate-800 rounded-lg shadow-md overflow-hidden animate-pulse"
        >
          <div className="h-48 bg-slate-200 dark:bg-slate-700"></div>
          <div className="p-6">
            <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded mb-2"></div>
            <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded mb-4 w-3/4"></div>
            <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded mb-2"></div>
            <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded mb-4 w-1/2"></div>
            <div className="flex justify-between items-center">
              <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/3"></div>
              <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded w-20"></div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
