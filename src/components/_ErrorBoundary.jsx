import React from "react";

export default class ErrorBoundary extends React.Component {
    constructor(props){ super(props); this.state = { err:null }; }
    static getDerivedStateFromError(err){ return { err }; }
    componentDidCatch(err, info){ console.error("Caught by ErrorBoundary:", err, info); }
    render(){
        if(this.state.err){
            return (
                <div style={{padding:24, color:"#fff", background:"#1f2937"}}>
                    <h2>⚠️ Компонент дээр runtime алдаа гарлаа</h2>
                    <pre style={{whiteSpace:"pre-wrap"}}>{String(this.state.err?.message || this.state.err)}</pre>
                </div>
            );
        }
        return this.props.children;
    }
}
