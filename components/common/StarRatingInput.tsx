

import React, { useState } from 'react';
import { StarIcon } from '../../constants';

interface StarRatingInputProps {
  rating: number;
  setRating: (rating: number) => void;
  maxRating?: number;
  size?: 'sm' | 'md' | 'lg';
}

const StarRatingInput: React.FC<StarRatingInputProps> = ({ rating, setRating, maxRating = 5, size = 'md' }) => {
  const [hoverRating, setHoverRating] = useState(0);
  const iconSize = size === 'sm' ? 'h-5 w-5' : size === 'md' ? 'h-8 w-8' : 'h-10 w-10';

  return (
    <div className="flex items-center space-x-1">
      {[...Array(maxRating)].map((_, index) => {
        const starValue = index + 1;
        return (
          <button
            key={starValue}
            type="button"
            className={`transition-transform duration-150 focus:outline-none hover:scale-110 ${iconSize}`}
            onClick={() => setRating(starValue)}
            onMouseEnter={() => setHoverRating(starValue)}
            onMouseLeave={() => setHoverRating(0)}
            aria-label={`Rate ${starValue} out of ${maxRating} stars`}
          >
            <StarIcon filled={starValue <= (hoverRating || rating)} />
          </button>
        );
      })}
    </div>
  );
};

export default StarRatingInput;