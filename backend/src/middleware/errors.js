export function notFound(req,res){res.status(404).json({error:'Not found'});}
export function errors(err,req,res,next){console.error(err);res.status(err.status||500).json({error:err.status?err.message:'Server error'});}
