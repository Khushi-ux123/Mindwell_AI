

import React, { useState } from 'react';
import Logo from './Logo';

interface LoginProps {
    onLogin: (remember: boolean) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
    const [isRegistering, setIsRegistering] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);

    return (
        <div className="min-h-screen bg-[--color-bg-main] flex items-center justify-center">
            <div className="max-w-md w-full bg-[--color-bg-card] shadow-lg rounded-lg p-8 space-y-6">
                <div className="flex justify-center mb-4">
                    {/* FIX: Add the required `isCollapsed` prop to the Logo component. */}
                    <Logo isCollapsed={false} />
                </div>
                <div className="text-center">
                    <p className="text-[--color-text-secondary]">
                        {isRegistering ? 'Create your account to get started' : 'Sign in to your account'}
                    </p>
                </div>
                <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
                    {isRegistering && (
                         <div>
                            <label className="block text-sm font-medium text-[--color-text-main]">Full Name</label>
                            <input
                                type="text"
                                className="mt-1 block w-full px-3 py-2 bg-[--color-bg-input] border border-[--color-border] rounded-md shadow-sm placeholder-[--color-text-subtle] focus:outline-none focus:ring-[--color-primary] focus:border-[--color-primary]"
                                placeholder="John Doe"
                            />
                        </div>
                    )}
                    <div>
                        <label className="block text-sm font-medium text-[--color-text-main]">Email Address</label>
                        <input
                            type="email"
                            className="mt-1 block w-full px-3 py-2 bg-[--color-bg-input] border border-[--color-border] rounded-md shadow-sm placeholder-[--color-text-subtle] focus:outline-none focus:ring-[--color-primary] focus:border-[--color-primary]"
                            placeholder="you@example.com"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-[--color-text-main]">Password</label>
                        <input
                            type="password"
                            className="mt-1 block w-full px-3 py-2 bg-[--color-bg-input] border border-[--color-border] rounded-md shadow-sm placeholder-[--color-text-subtle] focus:outline-none focus:ring-[--color-primary] focus:border-[--color-primary]"
                            placeholder="••••••••"
                        />
                    </div>
                     {isRegistering && (
                         <div>
                            <label className="block text-sm font-medium text-[--color-text-main]">Confirm Password</label>
                            <input
                                type="password"
                                className="mt-1 block w-full px-3 py-2 bg-[--color-bg-input] border border-[--color-border] rounded-md shadow-sm placeholder-[--color-text-subtle] focus:outline-none focus:ring-[--color-primary] focus:border-[--color-primary]"
                                placeholder="••••••••"
                            />
                        </div>
                    )}
                    {!isRegistering && (
                        <div className="flex items-center justify-between">
                            <div className="flex items-center">
                                <input
                                    id="remember-me"
                                    name="remember-me"
                                    type="checkbox"
                                    checked={rememberMe}
                                    onChange={(e) => setRememberMe(e.target.checked)}
                                    className="h-4 w-4 text-[--color-primary] border-[--color-border] rounded focus:ring-[--color-primary]"
                                />
                                <label htmlFor="remember-me" className="ml-2 block text-sm text-[--color-text-secondary]">
                                    Remember me
                                </label>
                            </div>
                        </div>
                    )}
                    <button
                        onClick={() => onLogin(rememberMe)}
                        className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-[--color-text-on-primary] bg-[--color-primary] hover:bg-[--color-primary-hover] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[--color-primary]"
                    >
                        {isRegistering ? 'Register' : 'Sign In'}
                    </button>
                </form>
                <div className="text-center">
                    <button
                        onClick={() => setIsRegistering(!isRegistering)}
                        className="font-medium text-[--color-primary] hover:text-[--color-primary-hover]"
                    >
                        {isRegistering ? 'Already have an account? Sign in' : "Don't have an account? Register"}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Login;