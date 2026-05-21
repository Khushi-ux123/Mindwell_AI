import React from 'react';

interface LogoProps {
    isCollapsed: boolean;
}

/**
 * MindWell AI Logo Component.
 * 
 * ==========================================================
 * === IMPORTANT: HOW TO MAKE YOUR LOGO APPEAR ===
 * ==========================================================
 * 1. This component is set up to display a file named 'micon.png'.
 * 2. You MUST place your 'micon.png' file in the root directory
 *    of your project, at the same level as your `index.html` file.
 * 3. The path `/micon.png` is correct and should not be changed.
 *    If the logo does not appear, the file is in the wrong location.
 * ==========================================================
 */
const Logo: React.FC<LogoProps> = ({ isCollapsed }) => {
    return (
        <div className={`flex items-center gap-3 ${isCollapsed ? 'justify-center' : ''}`}>
            <img 
                src="/micon.png" 
                alt="MindWell AI Logo" 
                className="h-10 w-10 object-contain" 
            />
            {!isCollapsed && (
                <span className="text-2xl font-bold text-[--color-text-main] whitespace-nowrap">
                    MindWell AI
                </span>
            )}
        </div>
    );
};

export default Logo;