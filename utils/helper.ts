export const formatName = (username: string): string => {
    if (!username) return username;

    // Insert space before number(s)
    const withSpace = username.replace(/(\D)(\d)/g, '$1 $2');

    // Capitalize first letter
    return withSpace.charAt(0).toUpperCase() + withSpace.slice(1);
};