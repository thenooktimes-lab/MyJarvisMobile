import { Languages } from "lucide-react";

interface LanguageSelectorProps {
  currentLanguage: 'en' | 'hi' | 'hinglish';
  onLanguageChange: (language: 'en' | 'hi' | 'hinglish') => void;
}

export function LanguageSelector({ currentLanguage, onLanguageChange }: LanguageSelectorProps) {
  const languages = [
    { code: 'en' as const, name: 'English', nativeName: 'English' },
    { code: 'hi' as const, name: 'Hindi', nativeName: 'हिंदी' },
    { code: 'hinglish' as const, name: 'Hinglish', nativeName: 'Hinglish' }
  ];

  return (
    <div className="px-4 mb-6" data-testid="language-selector">
      <div className="holographic rounded-xl p-4">
        <h3 className="font-orbitron text-md font-semibold mb-3 flex items-center">
          <Languages className="text-accent mr-2 w-4 h-4" />
          Language Settings
        </h3>
        
        <div className="grid grid-cols-3 gap-2">
          {languages.map((language) => (
            <button
              key={language.code}
              onClick={() => onLanguageChange(language.code)}
              className={`holographic rounded-lg p-2 text-center hover-elevate ${
                currentLanguage === language.code ? 'glow-strong' : ''
              }`}
              data-testid={`button-language-${language.code}`}
            >
              <p className="text-sm font-medium">{language.nativeName}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
