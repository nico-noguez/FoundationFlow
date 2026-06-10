/**
 * API utility functions for the Foundation Flow client
 */

const API_BASE_URL = "";

/**
 * Change user password
 * @param {number} userId - The user ID
 * @param {string} currentPassword - Current password
 * @param {string} newPassword - New password
 * @returns {Promise<Object>} Response from server
 */
export async function changePassword(userId, currentPassword, newPassword) {
    try {
        const response = await fetch(`${API_BASE_URL}/api/password_change`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                user_id: userId,
                current_password: currentPassword,
                new_password: newPassword,
            }),
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to change password");
        }

        return data;
    } catch (error) {
        console.error("Password change error:", error);
        throw error;
    }
}
