import { useMemo } from 'react';
import { Check, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PasswordStrengthMeterProps {
  password: string;
}

const REQUIREMENTS = [
  { label: 'At least 8 characters', test: (p: string) => p.length >= 8 },
  { label: 'One uppercase letter', test: (p: string) => /[A-Z]/.test(p) },
  { label: 'One number', test: (p: string) => /[0-9]/.test(p) },
];

export function PasswordStrengthMeter({ password }: PasswordStrengthMeterProps) {
  const passed = useMemo(() => REQUIREMENTS.filter(r => r.test(password)).length, [password]);
  const strength = passed === 0 ? 0 : passed <= 1 ? 1 : passed <= 2 ? 2 : 3;
  const strengthLabel = ['', 'Weak', 'Medium', 'Strong'][strength];
  const strengthColor = ['bg-muted', 'bg-destructive', 'bg-yellow-500', 'bg-green-500'][strength];

  if (!password) return null;

  return (
    <div className="space-y-2 mt-2">
      {/* Strength bar */}
      <div className="flex gap-1">
        {[1, 2, 3].map(i => (
          <div
            key={i}
            className={cn(
              'h-1.5 flex-1 rounded-full transition-colors',
              i <= strength ? strengthColor : 'bg-muted'
            )}
          />
        ))}
      </div>
      <p className={cn(
        'text-xs font-medium',
        strength <= 1 ? 'text-destructive' : strength === 2 ? 'text-yellow-600' : 'text-green-600'
      )}>
        {strengthLabel}
      </p>

      {/* Requirements checklist */}
      <ul className="space-y-1">
        {REQUIREMENTS.map(req => {
          const met = req.test(password);
          return (
            <li key={req.label} className="flex items-center gap-1.5 text-xs">
              {met ? (
                <Check className="h-3 w-3 text-green-600 shrink-0" />
              ) : (
                <X className="h-3 w-3 text-muted-foreground shrink-0" />
              )}
              <span className={met ? 'text-green-600' : 'text-muted-foreground'}>{req.label}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function isPasswordValid(password: string): boolean {
  return REQUIREMENTS.every(r => r.test(password));
}
