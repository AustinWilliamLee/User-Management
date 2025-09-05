import { ErrorResponse } from './typeResponse';

const formatName = (username: string): string => {
    if (!username) return username;

    // Insert space before number(s)
    const withSpace = username.replace(/(\D)(\d)/g, '$1 $2');

    // Capitalize first letter
    return withSpace.charAt(0).toUpperCase() + withSpace.slice(1);
};

const formatCustomDateTime = (date: Date | null): string => {
    if (!date) return '';

    const day = date.getDate().toString().padStart(2, '0');
    const month = date.toLocaleString('en-US', { month: 'short' });
    const year = date.getFullYear();
    const weekday = date.toLocaleString('en-US', { weekday: 'long' });

    let hours = date.getHours();
    const minutes = date.getMinutes().toString().padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';

    hours = hours % 12;
    hours = hours === 0 ? 12 : hours; // handle midnight and noon
    const hourString = hours.toString().padStart(2, '0');

    return `${day} ${month} ${year} ${weekday} ${hourString}:${minutes} ${ampm}`;
};


const parseError = (error: unknown) => {
    let errorMsg = 'Login failed.';
    let errorCode = 'UNKNOWN_ERROR';

    if (typeof error === 'object' && error !== null) {
        const err = error as ErrorResponse;

        if (err.data) {
            if (err.data.message) {
                errorMsg = err.data.message;
            }
            if (err.data.error?.details) {
                errorMsg += `: ${err.data.error.details}`;
            }
            if (err.data.error?.code) {
                errorCode = err.data.error.code;
            }
        } else if (err.message) {
            errorMsg = err.message;
        }
    } else if (typeof error === 'string') {
        errorMsg = error;
    }

    return { errorCode, errorMsg };
};


export {
    formatName,
    formatCustomDateTime,
    parseError
}