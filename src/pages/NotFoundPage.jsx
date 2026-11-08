import React from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Frown } from 'lucide-react';
import { Button } from '@/components/ui/button';

const NotFoundPage = () => {
    return (
        <>
            <Helmet>
                <title>404 - Page Not Found</title>
            </Helmet>
            <div className="flex flex-col items-center justify-center h-full text-center p-8">
                <motion.div
                    initial={{ scale: 0.5, opacity: 0, rotate: -30 }}
                    animate={{ scale: 1, opacity: 1, rotate: 0 }}
                    transition={{ type: 'spring', stiffness: 100, damping: 10 }}
                >
                    <Frown className="w-32 h-32 text-red-500" />
                </motion.div>
                <motion.h1
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.2, duration: 0.5 }}
                    className="text-6xl font-bold text-white mt-6"
                >
                    404
                </motion.h1>
                <motion.p
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.4, duration: 0.5 }}
                    className="text-xl text-slate-400 mt-4"
                >
                    Whoops! Looks like you're lost in the multiverse.
                </motion.p>
                <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.6, duration: 0.5 }}
                    className="mt-8"
                >
                    <Link to="/dashboard">
                        <Button size="lg" className="bg-red-600 hover:bg-red-700">
                            Go Back to Safety (Dashboard)
                        </Button>
                    </Link>
                </motion.div>
            </div>
        </>
    );
};

export default NotFoundPage;