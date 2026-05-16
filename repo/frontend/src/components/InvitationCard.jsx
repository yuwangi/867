import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';

export default function InvitationCard() {
    const { id } = useParams();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await axios.get(`/api/invites/${id}`);
                setData(response.data);
            } catch (err) {
                setError('数据检索失败，ID无效或网络中断 (DATA RETRIEVAL FAILED)');
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [id]);

    if (loading) {
        return (
            <div className="text-neon-blue font-mono animate-pulse text-xl">
                读取数据流中 (LOADING DATA STREAMS)...
            </div>
        );
    }

    if (error) {
        return (
            <div className="text-center">
                <div className="text-red-500 font-tech text-2xl mb-4">系统错误 (SYSTEM ERROR)</div>
                <div className="text-gray-400 font-mono mb-6">{error}</div>
                <Link to="/" className="text-neon-blue border-b border-neon-blue hover:text-white transition-colors">返回基地 (RETURN TO BASE)</Link>
            </div>
        );
    }

    const themeColors = {
        blue: 'text-neon-blue border-neon-blue shadow-neon-blue',
        purple: 'text-neon-purple border-neon-purple shadow-neon-purple',
        green: 'text-neon-green border-neon-green shadow-neon-green',
    };

    const activeTheme = themeColors[data.theme_color] || themeColors['blue'];

    return (
        <div className="perspective-1000 w-full max-w-2xl">
            <div className={`relative bg-dark-card border-2 ${activeTheme.split(' ')[1]} p-10 rounded-xl transform transition-transform hover:scale-[1.01] duration-500`}>
                
                {/* Holographic Corners */}
                <div className={`absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 ${activeTheme.split(' ')[1]} -translate-x-1 -translate-y-1`}></div>
                <div className={`absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 ${activeTheme.split(' ')[1]} translate-x-1 -translate-y-1`}></div>
                <div className={`absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 ${activeTheme.split(' ')[1]} -translate-x-1 translate-y-1`}></div>
                <div className={`absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 ${activeTheme.split(' ')[1]} translate-x-1 translate-y-1`}></div>

                {/* Content */}
                <div className="text-center relative z-10">
                    <div className="mb-8 opacity-70">
                        <span className="font-mono text-xs border border-gray-600 px-2 py-1 rounded text-gray-400">
                             标识码 ID: {data.id.toString().padStart(8, '0')} // 安全连接 (SECURE)
                        </span>
                    </div>

                    <h1 className={`text-5xl md:text-7xl font-tech mb-2 ${activeTheme.split(' ')[0]} drop-shadow-md tracking-widest`}>
                        邀请函
                    </h1>
                    <div className="text-xs font-mono text-gray-500 tracking-[0.5em] mb-4">INVITATION</div>
                    <div className="h-px w-32 bg-gray-700 mx-auto mb-8"></div>

                    <div className="mb-10">
                        <p className="text-gray-400 font-mono text-xs uppercase tracking-widest mb-2">受邀人 (Target Identity)</p>
                        <h2 className="text-4xl text-white font-medium tracking-wide">
                            {data.name}
                        </h2>
                    </div>

                    <div className="mb-12 bg-dark-bg p-6 rounded border border-gray-800 relative overflow-hidden group">
                         {/* Animated scan line inside text box */}
                         <div className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-${activeTheme.split(' ')[1].replace('border-', '')} to-transparent opacity-20 animate-scan`}></div>
                        
                        <div className={`absolute top-0 left-0 w-1 h-full ${activeTheme.split(' ')[1].replace('border', 'bg')}`}></div>
                        <p className="text-gray-300 font-mono leading-relaxed whitespace-pre-wrap text-left text-lg">
                            {data.message}
                        </p>
                    </div>

                </div>

                {/* Scanline Effect */}
                <div className="absolute inset-0 pointer-events-none bg-scanlines opacity-10"></div>
            </div>
            
             <div className="text-center mt-8">
                 <Link to="/" className="text-gray-500 font-mono text-xs hover:text-white transition-colors">
                     [ 发起新传输 CREATE NEW ]
                 </Link>
             </div>
        </div>
    );
}
