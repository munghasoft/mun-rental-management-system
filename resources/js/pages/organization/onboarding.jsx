import { Head, useForm } from '@inertiajs/react';

function Onboarding() {

    const {data, setData, post, processing, errors} = useForm({
        organization_name: '',
        owner_full_name: '',
        owner_phone: '',
        owner_email: '',
    });

    function handleSubmit(event) {
        event.preventDefault();

        post('/organization/onboarding');
    }

    return (
        <>
            <head title="Organization Setup" />

            <div className='min-h-screen bg-[#142b3b] flex items-center justify-center px-4 py-8 sm:px-6 sm:py-10'>

                <div className='w-full max-w-2xl'>

                    <div className='text-center md-8'>
                        <h1 className='text-2xl sm:text-3xl font-bold text-white'>
                            Set Up Your Rental Business.
                        </h1>
                        <p className='text-slate-400 mt-3'>
                            Let's get your organization ready. Enter your business information below.
                        </p>
                    </div>

                    <div className='bg-[#1d3a4d] border border-[#29485b] rounded-2xl p-5 sm:p-8 shadow-xl'>
                        <div className='mb-7'>
                            <h2 className='text-xl font-semibold text-white'>
                                Organization Information.
                            </h2>

                            <p className='text-sm text-slate-400 mt1'>
                                Tell us about your rental business.
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} className='space-y-6'>

                            <div>

                                <label className='block text-sm font-medium text-slate-200 mb-2'>Organization Name</label>

                                <input type="text" value={data.organization_name}
                                onChange={(event) => setData('organization_name', event.target.value)}
                                placeholder='Enter rental Business name'
                                className='w-full rounded-lg border border-[#36566a] px-4 py-3 text-white text-base placeholder:text-slate-200 focus:border-teal-500 focus:outline-0 focus:ring-2 focus:ring-teal-500/20' required />

                                {errors.organization_name && (

                                    <p className='text-sm text-red-400 mt-2'>
                                        {errors.organization_name}
                                    </p>
                                )}
                            </div>

                            <div className='border-t border-[#36566a] pt-6'>

                                <h2 className='text-xl font-semibold text-white'>
                                    Primary Owner Information.
                                </h2>
                                
                            </div>

                            <div>

                                <label className='block text-sm font-medium text-slate-200 mb-2'>Owner's Full Name</label>

                                <input type="text" value={data.owner_full_name}
                                onChange={(event) => setData('owner_full_name', event.target.value)}
                                placeholder='Enter owner full name'
                                className='w-full rounded-lg border border-[#36566a] px-4 py-3 text-white text-base placeholder:text-slate-200 focus:border-teal-500 focus:outline-0 focus:ring-2 focus:ring-teal-500/20' required />

                                {errors.owner_full_name && (

                                    <p className='text-sm text-red-400 mt-2'>
                                        {errors.owner_full_name}
                                    </p>
                                )}
                            </div>

                            <div>

                                <label className='block text-sm font-medium text-slate-200 mb-2'>Owner's Phone Number</label>

                                <input type="tel" value={data.owner_phone}
                                onChange={(event) => setData('owner_phone', event.target.value)}
                                placeholder='e.g 07xxxxxxxx'
                                className='w-full rounded-lg border border-[#36566a] px-4 py-3 text-white text-base placeholder:text-slate-200 focus:border-teal-500 focus:outline-0 focus:ring-2 focus:ring-teal-500/20' required />

                                {errors.owner_phone && (

                                    <p className='text-sm text-red-400 mt-2'>
                                        {errors.owner_phone}
                                    </p>
                                )}
                            </div>

                            <div>

                                <label className='block text-sm font-medium text-slate-200 mb-2'>Owner's Email address 
                                    <span className='text-slate-500 font-normal ml-2'>(Optional)</span>
                                </label>

                                <input type="email" value={data.owner_email}
                                onChange={(event) => setData('owner_email', event.target.value)}
                                placeholder='Enter owner email address'
                                className='w-full rounded-lg border border-[#36566a] px-4 py-3 text-white text-base placeholder:text-slate-200 focus:border-teal-500 focus:outline-0 focus:ring-2 focus:ring-teal-500/20' required />

                                {errors.owner_email && (

                                    <p className='text-sm text-red-400 mt-2'>
                                        {errors.owner_email}
                                    </p>
                                )}
                            </div>

                            <div className='pt-4'>
                                <button
                                type='submit'
                                disabled={processing}
                                className='w-full min-h-12 rounded-lg bg-[#0f766e] px-5 py-3 text-base text-white transition-colors duration-200 hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:ring-offset-2 focus:ring-offset-[#1D3A4D] disabled:opacity-50 disabled:cursor-not-allowed'>
                                    {processing ? 'creating Organization....': 'continue'}
                                </button>
                            </div>
                        </form>
                    </div>

                    <p className='text-center text-xs text-slate-500'>
                        Your organization information will be protected and accesible according to your account permissions.
                    </p>
                </div>
            </div>
        
        </>
    );
}

export default Onboarding;