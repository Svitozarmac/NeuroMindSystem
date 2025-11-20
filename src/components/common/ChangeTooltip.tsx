import { useEffect, useRef, useState } from 'react';
import { Clock, ArrowRight } from 'lucide-react';

interface ChangeTooltipProps {
  children: React.ReactNode;
  previousValue: any;
  currentValue: any; // Add current value prop
  changeAge: number;
  fieldName: string;
}

const ChangeTooltip = ({ children, previousValue, currentValue, changeAge, fieldName }: ChangeTooltipProps) => {
  const [isVisible, setIsVisible] = useState(false);
  const [position, setPosition] = useState<'above' | 'below'>('below');
  const containerRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isVisible) {
      return;
    }

    const recalcPosition = () => {
      if (!containerRef.current || !tooltipRef.current) {
        return;
      }

      const containerRect = containerRef.current.getBoundingClientRect();
      const tooltipHeight = tooltipRef.current.offsetHeight;
      const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
      const spaceBelow = viewportHeight - containerRect.bottom;

      if (spaceBelow < tooltipHeight + 16 && containerRect.top > tooltipHeight + 16) {
        setPosition('above');
      } else {
        setPosition('below');
      }
    };

    recalcPosition();

    window.addEventListener('scroll', recalcPosition, true);
    window.addEventListener('resize', recalcPosition);

    return () => {
      window.removeEventListener('scroll', recalcPosition, true);
      window.removeEventListener('resize', recalcPosition);
    };
  }, [isVisible]);

  const formatValue = (value: any): string => {
    if (value === null || value === undefined) return 'null';
    if (typeof value === 'boolean') return value ? 'Yes' : 'No';
    if (typeof value === 'string' && value === '') return 'empty';
    return String(value);
  };

  const formatChangeAge = (age: number): string => {
    if (age < 1) {
      return `${Math.round(age * 60)}m ago`;
    } else if (age < 24) {
      return `${Math.round(age)}h ago`;
    } else {
      return `${Math.round(age / 24)}d ago`;
    }
  };

  return (
    <div 
      ref={containerRef}
      className="relative inline-block"
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
    >
      {children}
      
      {isVisible && (
        <div
          ref={tooltipRef}
          className={`absolute z-50 w-80 p-3 bg-gray-900 text-white text-sm rounded-lg shadow-lg border border-gray-700 ${
            position === 'below' ? 'mt-2 top-full' : 'mb-2 bottom-full'
          }`}
          style={{ left: position === 'below' ? undefined : 0 }}
        >
          <div className="flex items-center mb-2">
            <Clock className="h-4 w-4 mr-2 text-yellow-400" />
            <span className="font-medium text-yellow-400">Recent Change</span>
          </div>
          
          <div className="space-y-2">
            <div>
              <span className="text-gray-300 text-xs uppercase tracking-wide">Field:</span>
              <div className="text-white font-medium">{fieldName}</div>
            </div>
            
            <div className="flex items-center space-x-2">
              <div className="flex-1">
                <span className="text-gray-300 text-xs uppercase tracking-wide">Previous:</span>
                <div className="text-red-300 font-mono text-xs bg-red-900/30 px-2 py-1 rounded">
                  {formatValue(previousValue)}
                </div>
              </div>
              
              <ArrowRight className="h-4 w-4 text-gray-400" />
              
              <div className="flex-1">
                <span className="text-gray-300 text-xs uppercase tracking-wide">Current:</span>
                <div className="text-green-300 font-mono text-xs bg-green-900/30 px-2 py-1 rounded">
                  {formatValue(currentValue)}
                </div>
              </div>
            </div>
            
            <div className="pt-2 border-t border-gray-700">
              <span className="text-gray-400 text-xs">
                Changed {formatChangeAge(changeAge)}
              </span>
            </div>
          </div>
          
          {/* Arrow */}
          {position === 'below' ? (
            <div className="absolute -top-2 left-4 w-0 h-0 border-l-4 border-r-4 border-b-4 border-transparent border-b-gray-900"></div>
          ) : (
            <div className="absolute -bottom-2 left-4 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
          )}
        </div>
      )}
    </div>
  );
};

export default ChangeTooltip;
