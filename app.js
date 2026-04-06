
module.exports=function (template,product){
    let output=template.replace('{{%Name%}}',product.name);
    output=output.replace('{{%Brand%}}',product.brand);
      output=output.replace('{{%Price%}}',product.price);
        output=output.replace('{{%Stock%}}',product.inStock);
          output=output.replace('{{%id%}}',product.id);
        return output;
}