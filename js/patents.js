(() => {
    const target = document.querySelector('[data-patent-list]');
    if (!target) return;

    const records = [
        {"type":"发明专利","name":"重载车辆多轴多源制动协同控制方法","number":"ZL202511492215.4","people":["魏凌涛","徐浚","彭友谊","蒋品","贾宏飞","肖宇辰","杜恒","林歆悠"],"status":"有权","granted":"2026-02-13","filed":"2025-10-20","publication":"CN120942021B"},
        {"type":"发明专利","name":"模块化多轴冗余制动系统及其制动压力分布式计算分配方法","number":"ZL202511365925.0","people":["魏凌涛","肖宇辰","徐浚","杜恒","蒋金","孙兆聪","林歆悠","刘钱源"],"status":"有权","granted":"2026-01-13","filed":"2025-09-24","publication":"CN120863581B"},
        {"type":"发明专利","name":"多齿轮安全冗余的方向盘转角传感器及其故障检测方法","number":"202511151020.3","people":["王浩杰","陈琰","杜恒","魏凌涛","蒋金","孙兆聪","肖宇辰","徐浚","李泽荣"],"status":"审查中","granted":null,"filed":"2025-08-18","publication":"CN121019695A"},
        {"type":"发明专利","name":"一种具备故障处理机制的转角信号安全冗余测量方法","number":"202510977978.1","people":["王浩杰","肖宇辰","魏凌涛","杜恒","蒋金","孙兆聪","陈琰","徐浚","李泽荣"],"status":"审查中","granted":null,"filed":"2025-07-16","publication":"CN120840733A"},
        {"type":"发明专利","name":"Adjustable tie rod closed-loop pump-controlled steering system and method based on flow compensation control","number":"GB2503499.2","people":["杜恒","郑于蓝","张志忠","徐浚","李苏","章小龙","黄惠","李雨铮"],"status":"审查中","granted":null,"filed":"2025-03-10","publication":"GB2701108A"},
        {"type":"发明专利","name":"一种容积调速式电液转向系统双目标超螺旋滑模控制方法","number":"ZL202410601131.9","people":["杜恒","徐浚","张志忠","郑于蓝","李苏","林谢昭","郭堃","黄惠","李雨铮","章小龙"],"status":"有权","granted":"2025-10-28","filed":"2024-05-15","publication":"CN118457703B"},
        {"type":"发明专利","name":"基于流量补偿控制的可调横拉杆闭式泵控转向系统及方法","number":"ZL202410279049.9","people":["杜恒","郑于蓝","张志忠","徐浚","李苏","章小龙","黄惠","李雨铮"],"status":"有权","granted":"2026-09-01","filed":"2024-03-12","publication":"CN117922679B"},
        {"type":"发明专利","name":"一种泵控电液转向系统的变速趋近与扰动补偿控制方法","number":"ZL202410127026.6","people":["杜恒","李苏","张志忠","郑于蓝","徐浚","黄惠","章小龙","郭堃"],"status":"有权","granted":"2025-10-28","filed":"2024-01-30","publication":"CN117970803B"},
        {"type":"发明专利","name":"一种用于多轴车辆的鲁棒超螺旋滑模控制方法","number":"ZL202311676134.0","people":["章小龙","杜恒","万嘉伟","余亚津","庄娉婷","徐浚","程前","叶祺滨","谢真","陈沛扬"],"status":"有权","granted":"2024-03-12","filed":"2023-12-08","publication":"CN117369287B"},
        {"type":"发明专利","name":"一种用于多轴线控底盘的抗干扰直接横摆力矩控制方法","number":"ZL202311677370.4","people":["章小龙","余亚津","杜恒","庄娉婷","徐浚","刘祺慧","程前","万嘉伟","叶祺滨","谢真"],"status":"有权","granted":"2024-03-08","filed":"2023-12-08","publication":"CN117360486B"},
        {"type":"发明专利","name":"一种容积/节流调速模式切换的电液转向系统及控制方法","number":"ZL202310853443.4","people":["林谢昭","徐浚","杜恒","李苏","俞建超","丁凯毅","张志忠","郑于蓝","章小龙"],"status":"有权","granted":"2026-02-06","filed":"2023-07-12","publication":"CN116890909B"},
        {"type":"发明专利","name":"泵控主驱横拉杆辅助阀控的电液转向系统及控制方法","number":"ZL202310469334.2","people":["杜恒","李函锦","李苏","章小龙","徐浚","张志忠","黄惠","李雨铮"],"status":"有权","granted":"2026-03-17","filed":"2023-04-27","publication":"CN116331342B"}
    ];
    records.sort((first, second) => {
        const rankDifference = first.people.indexOf('徐浚') - second.people.indexOf('徐浚');
        if (rankDifference) return rankDifference;
        if (first.granted && second.granted) return first.granted.localeCompare(second.granted);
        return Number(Boolean(second.granted)) - Number(Boolean(first.granted));
    });

    const category = document.getElementById('patent-category');
    const render = () => {
        const fragment = document.createDocumentFragment();
        for (const record of records) {
            const rank = record.people.indexOf('徐浚') + 1;
            if (!rank || (target.dataset.patentList === 'selected' && rank > 4)) continue;
            if (category && category.value && record.type !== category.value) continue;

            const card = document.createElement('article');
            card.className = 'item patent-entry';
            const heading = document.createElement('h3');
            heading.className = 'item-title';
            const date = document.createElement(record.granted ? 'time' : 'span');
            date.className = 'project-date';
            if (record.granted) {
                date.dateTime = record.granted;
                date.textContent = record.granted.slice(0, 7).replace('-', '.');
                date.title = '授权时间 ' + record.granted;
            } else {
                date.textContent = '待授权';
            }
            const link = document.createElement('a');
            link.href = 'https://patents.google.com/patent/' + record.publication + (record.publication.startsWith('GB') ? '/en' : '/zh');
            link.textContent = record.name;
            heading.append(date, link);
            const details = document.createElement('dl');
            for (const [label, value] of [
                ['知识产权类别', record.type],
                [record.granted ? '专利号' : '申请号', record.number],
                ['发明人', record.people.join('、')],
                ['法律状态', record.status],
                ['授权时间', record.granted || '—'],
                ['申请时间', record.filed]
            ]) {
                const field = document.createElement('div');
                const term = document.createElement('dt');
                term.textContent = label;
                const description = document.createElement('dd');
                if (label === '法律状态') description.className = record.status === '有权' ? 'patent-active' : 'patent-other';
                if (label === '发明人') {
                    field.className = 'patent-inventors';
                    record.people.forEach((name, index) => {
                        if (index) description.append('、');
                        const person = document.createElement(name === '徐浚' ? 'strong' : 'span');
                        person.textContent = name;
                        description.append(person);
                    });
                } else description.textContent = value;
                field.append(term, description);
                details.append(field);
            }
            card.append(heading, details);
            fragment.append(card);
        }
        if (!fragment.childElementCount) fragment.append('暂无此类别的公开记录。');
        target.replaceChildren(fragment);
    };
    category?.addEventListener('change', render);
    render();
})();
