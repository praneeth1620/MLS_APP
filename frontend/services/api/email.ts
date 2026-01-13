// Email sending has been removed. Keep a no-op stub so imports do not break.
export const emailService = {
  sendEmployeeId: async (_toEmail: string, _employeeId: string) => {
    return false;
  },
};
