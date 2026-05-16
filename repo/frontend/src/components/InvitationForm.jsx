import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function InvitationForm() {
    const { register, handleSubmit, formState: { errors } } = useForm();
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState('');
    const navigate = useNavigate();

    const onSubmit = async (data) => {
        setSubmitting(true);
        setSubmitError('');
        try {
            // In Docker, 'api' is proxied by Nginx to the backend container
            const response = await axios.post('/api/invites', data);
            if (response.data && response.data.id) {
                navigate(`/invite/${response.data.id}`);
            }
        } catch (error) {
            console.error('Error submitting:', error);
            setSubmitError(error.response?.data?.error || '传输失败，请重试 (TRANSMISSION FAILED)');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="w-full max-w-lg relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-neon-blue to-neon-purple rounded-lg blur opacity-40 group-hover:opacity-100 transition duration-1000 group-hover:duration-200"></div>
            <div className="relative bg-dark-card border border-dark-surface p-8 rounded-lg shadow-2xl backdrop-filter backdrop-blur-xl">
                <h2 className="text-3xl font-tech text-white mb-2 text-center tracking-widest uppercase">
                    初始化邀请协议
                </h2>
                <p className="text-center text-gray-400 font-mono text-xs mb-6">INITIALIZE PROTOCOL v2.4</p>
                
                {submitError && (
                    <div className="mb-4 p-3 border border-red-500 bg-red-500 bg-opacity-10 text-red-500 font-mono text-sm">
                        [错误 ERROR]: {submitError}
                    </div>
                )}

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                    <div>
                        <label className="block text-neon-blue text-xs font-tech uppercase mb-1 tracking-wider">目标代号 (Target Identity - Name)</label>
                        <input 
                            {...register("name", { required: "需输入目标代号 (Identity required)", maxLength: { value: 50, message: "长度限制 50 (Max length 50)" } })}
                            className="w-full bg-dark-bg border border-gray-700 focus:border-neon-blue focus:ring-1 focus:ring-neon-blue text-white px-4 py-3 outline-none transition-all font-mono rounded"
                            placeholder="请输入受邀人姓名"
                        />
                        {errors.name && <span className="text-red-500 text-xs mt-1 block font-mono">:: {errors.name.message}</span>}
                    </div>

                    <div>
                        <label className="block text-neon-purple text-xs font-tech uppercase mb-1 tracking-wider">通讯链路 (Email) [可选]</label>
                        <input 
                            type="email"
                            {...register("email")}
                            className="w-full bg-dark-bg border border-gray-700 focus:border-neon-purple focus:ring-1 focus:ring-neon-purple text-white px-4 py-3 outline-none transition-all font-mono rounded"
                            placeholder="user@network.com"
                        />
                    </div>

                    <div>
                        <label className="block text-neon-green text-xs font-tech uppercase mb-1 tracking-wider">载荷数据 (Message)</label>
                        <textarea 
                            {...register("message", { required: "需输入邀请内容 (Payload required)", maxLength: { value: 500, message: "长度限制 500 (Max length 500)" } })}
                            rows="4"
                            className="w-full bg-dark-bg border border-gray-700 focus:border-neon-green focus:ring-1 focus:ring-neon-green text-white px-4 py-3 outline-none transition-all font-mono rounded resize-none"
                            placeholder="在此输入详细的邀请信息、时间、地点及其他机密数据..."
                        ></textarea>
                         {errors.message && <span className="text-red-500 text-xs mt-1 block font-mono">:: {errors.message.message}</span>}
                         <div className="text-right text-gray-600 text-[10px] mt-1 font-mono">最大载荷 500 字节 (MAX 500 BYTES)</div>
                    </div>

                    <div>
                         <label className="block text-gray-400 text-xs font-tech uppercase mb-1 tracking-wider">视觉主题 (Theme Signature)</label>
                         <select {...register("theme_color")} className="w-full bg-dark-bg border border-gray-700 text-white px-4 py-3 outline-none font-mono rounded appearance-none">
                            <option value="blue">霓虹蓝调 (NEON TYPE-01)</option>
                            <option value="purple">赛博紫韵 (NEON TYPE-02)</option>
                            <option value="green">矩阵绿光 (NEON TYPE-03)</option>
                         </select>
                    </div>

                    <button 
                        type="submit" 
                        disabled={submitting}
                        className={`w-full py-4 mt-4 bg-transparent border border-[#00f3ff] text-[#fff] font-tech uppercase tracking-widest hover:bg-[#00f3ff] hover:text-black transition-all duration-300 relative overflow-hidden group ${submitting ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                        <span className="relative z-10">{submitting ? '数据传输中 (TRANSMITTING)...' : '执行序列 (EXECUTE SEQUENCE)'}</span>
                        <div className="absolute inset-0 bg-[#00f3ff] translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out z-0"></div>
                    </button>
                </form>
            </div>
        </div>
    );
}
