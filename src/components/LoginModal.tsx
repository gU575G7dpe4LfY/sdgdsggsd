import React, { useState } from 'react';
import { X, Mail, Lock, User, Eye, EyeOff, Shield, Zap } from 'lucide-react';
import { useAuth } from './AuthContext';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose }) => {
  const { login, register, isLoading } = useAuth();
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    username: '',
    password: '',
    confirmPassword: ''
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.email) {
      newErrors.email = 'Email requis';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email invalide';
    }

    if (!isLoginMode && !formData.username) {
      newErrors.username = 'Nom d\'utilisateur requis';
    } else if (!isLoginMode && formData.username.length < 3) {
      newErrors.username = 'Minimum 3 caractères';
    }

    if (!formData.password) {
      newErrors.password = 'Mot de passe requis';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Minimum 6 caractères';
    }

    if (!isLoginMode && formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Les mots de passe ne correspondent pas';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsSubmitting(true);
    
    try {
      let success = false;
      
      if (isLoginMode) {
        success = await login(formData.email, formData.password);
        if (!success) {
          setErrors({ general: 'Email ou mot de passe incorrect' });
        }
      } else {
        success = await register(formData.email, formData.username, formData.password);
        if (!success) {
          setErrors({ general: 'Cet email ou nom d\'utilisateur existe déjà' });
        }
      }
      
      if (success) {
        onClose();
        setFormData({ email: '', username: '', password: '', confirmPassword: '' });
        setErrors({});
      }
    } catch (error) {
      setErrors({ general: 'Une erreur est survenue' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const switchMode = () => {
    setIsLoginMode(!isLoginMode);
    setErrors({});
    setFormData({ email: '', username: '', password: '', confirmPassword: '' });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Overlay avec effet Matrix */}
      <div className="absolute inset-0 bg-black/90 backdrop-blur-sm">
        {/* Particules Matrix */}
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(20)].map((_, i) => (
            <div
              key={i}
              className="absolute text-cyan-400/30 font-mono text-xs animate-matrix-rain"
              style={{
                left: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 3}s`,
                animationDuration: `${4 + Math.random() * 2}s`,
                textShadow: '0 0 8px #00FFFF'
              }}
            >
              {['0', '1', 'X', '#', 'LOGIN', 'AUTH', '█', '▓'][Math.floor(Math.random() * 8)]}
            </div>
          ))}
        </div>
      </div>

      {/* Modal */}
      <div className="relative w-full max-w-md bg-black/95 backdrop-blur-xl border border-cyan-400/40 rounded-xl p-6 sm:p-8
                      shadow-[0_0_50px_rgba(0,255,255,0.3)] animate-float-gentle">
        
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-cyan-400/20 rounded-lg">
              <Shield className="w-6 h-6 text-cyan-400" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold font-mono text-cyan-400 tracking-[0.1em]"
                style={{ 
                  textShadow: '0 0 15px #00FFFF',
                  fontFamily: "'Audiowide', 'Share Tech Mono', 'Orbitron', monospace"
                }}>
              {isLoginMode ? 'CONNEXION' : 'INSCRIPTION'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-cyan-400 hover:text-white transition-all duration-300 hover:scale-110"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email */}
          <div>
            <label className="block text-cyan-400 font-mono font-bold text-sm mb-2">
              EMAIL
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-cyan-400/60" />
              <input
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                className={`w-full pl-12 pr-4 py-3 bg-black/60 backdrop-blur-sm border rounded-lg
                          font-mono text-white placeholder-cyan-400/40
                          transition-all duration-300 focus:outline-none
                          ${errors.email 
                            ? 'border-red-400/60 focus:border-red-400/80' 
                            : 'border-cyan-400/40 focus:border-cyan-400/80'
                          }
                          focus:shadow-[0_0_20px_rgba(0,255,255,0.3)]`}
                placeholder="votre@email.com"
                disabled={isSubmitting}
              />
            </div>
            {errors.email && (
              <p className="text-red-400 font-mono text-xs mt-1">{errors.email}</p>
            )}
          </div>

          {/* Username (inscription seulement) */}
          {!isLoginMode && (
            <div>
              <label className="block text-cyan-400 font-mono font-bold text-sm mb-2">
                NOM D'UTILISATEUR
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-cyan-400/60" />
                <input
                  type="text"
                  value={formData.username}
                  onChange={(e) => handleInputChange('username', e.target.value)}
                  className={`w-full pl-12 pr-4 py-3 bg-black/60 backdrop-blur-sm border rounded-lg
                            font-mono text-white placeholder-cyan-400/40
                            transition-all duration-300 focus:outline-none
                            ${errors.username 
                              ? 'border-red-400/60 focus:border-red-400/80' 
                              : 'border-cyan-400/40 focus:border-cyan-400/80'
                            }
                            focus:shadow-[0_0_20px_rgba(0,255,255,0.3)]`}
                  placeholder="votre_pseudo"
                  disabled={isSubmitting}
                />
              </div>
              {errors.username && (
                <p className="text-red-400 font-mono text-xs mt-1">{errors.username}</p>
              )}
            </div>
          )}

          {/* Password */}
          <div>
            <label className="block text-cyan-400 font-mono font-bold text-sm mb-2">
              MOT DE PASSE
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-cyan-400/60" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={formData.password}
                onChange={(e) => handleInputChange('password', e.target.value)}
                className={`w-full pl-12 pr-12 py-3 bg-black/60 backdrop-blur-sm border rounded-lg
                          font-mono text-white placeholder-cyan-400/40
                          transition-all duration-300 focus:outline-none
                          ${errors.password 
                            ? 'border-red-400/60 focus:border-red-400/80' 
                            : 'border-cyan-400/40 focus:border-cyan-400/80'
                          }
                          focus:shadow-[0_0_20px_rgba(0,255,255,0.3)]`}
                placeholder="••••••••"
                disabled={isSubmitting}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-cyan-400/60 hover:text-cyan-400 transition-colors duration-300"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
            {errors.password && (
              <p className="text-red-400 font-mono text-xs mt-1">{errors.password}</p>
            )}
          </div>

          {/* Confirm Password (inscription seulement) */}
          {!isLoginMode && (
            <div>
              <label className="block text-cyan-400 font-mono font-bold text-sm mb-2">
                CONFIRMER LE MOT DE PASSE
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-cyan-400/60" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={formData.confirmPassword}
                  onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                  className={`w-full pl-12 pr-4 py-3 bg-black/60 backdrop-blur-sm border rounded-lg
                            font-mono text-white placeholder-cyan-400/40
                            transition-all duration-300 focus:outline-none
                            ${errors.confirmPassword 
                              ? 'border-red-400/60 focus:border-red-400/80' 
                              : 'border-cyan-400/40 focus:border-cyan-400/80'
                            }
                            focus:shadow-[0_0_20px_rgba(0,255,255,0.3)]`}
                  placeholder="••••••••"
                  disabled={isSubmitting}
                />
              </div>
              {errors.confirmPassword && (
                <p className="text-red-400 font-mono text-xs mt-1">{errors.confirmPassword}</p>
              )}
            </div>
          )}

          {/* Erreur générale */}
          {errors.general && (
            <div className="bg-red-400/10 border border-red-400/30 rounded-lg p-3">
              <p className="text-red-400 font-mono text-sm text-center">{errors.general}</p>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting || isLoading}
            className={`w-full py-4 px-6 rounded-lg font-mono font-bold text-lg tracking-[0.1em]
                      transition-all duration-300 transform relative overflow-hidden group
                      ${isSubmitting || isLoading
                        ? 'bg-gray-600/20 border-2 border-gray-600/40 text-gray-400 cursor-not-allowed'
                        : 'bg-gradient-to-r from-cyan-400/20 to-cyan-400/30 border-2 border-cyan-400 text-cyan-400 hover:from-cyan-400/30 hover:to-cyan-400/40 hover:scale-[1.02] hover:shadow-[0_0_40px_rgba(0,255,255,0.5)]'
                      }`}
            style={!isSubmitting && !isLoading ? { 
              textShadow: '0 0 15px #00FFFF',
              boxShadow: '0 0 30px rgba(0,255,255,0.3)'
            } : {}}
          >
            {/* Effet de brillance au hover */}
            {!isSubmitting && !isLoading && (
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent 
                             -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
            )}
            
            <div className="relative z-10">
              {isSubmitting || isLoading ? (
                <div className="flex items-center justify-center gap-3">
                  <div className="w-5 h-5 border-2 border-gray-400/30 border-t-gray-400 rounded-full animate-spin" />
                  <span>TRAITEMENT...</span>
                </div>
              ) : (
                <div className="flex items-center justify-center gap-3">
                  <Zap className="w-6 h-6" />
                  <span>{isLoginMode ? 'SE CONNECTER' : 'S\'INSCRIRE'}</span>
                </div>
              )}
            </div>
          </button>
        </form>

        {/* Switch Mode */}
        <div className="mt-6 text-center">
          <p className="text-cyan-400/60 font-mono text-sm mb-2">
            {isLoginMode ? 'Pas encore de compte ?' : 'Déjà un compte ?'}
          </p>
          <button
            onClick={switchMode}
            disabled={isSubmitting}
            className="text-cyan-400 hover:text-white font-mono font-bold text-sm tracking-[0.1em] 
                     transition-all duration-300 hover:scale-105 disabled:opacity-50"
            style={{ textShadow: '0 0 10px #00FFFF' }}
          >
            {isLoginMode ? 'CRÉER UN COMPTE' : 'SE CONNECTER'}
          </button>
        </div>
      </div>
    </div>
  );
};